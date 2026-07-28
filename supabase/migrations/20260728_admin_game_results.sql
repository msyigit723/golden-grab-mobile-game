-- 20260728_admin_game_results.sql
-- Add admin tracking columns to game_results and update claim_prize RPC

-- 1. Add missing admin columns
ALTER TABLE game_results ADD COLUMN IF NOT EXISTS delivery_status VARCHAR(30) DEFAULT 'Bekliyor';
ALTER TABLE game_results ADD COLUMN IF NOT EXISTS contacted_at TIMESTAMPTZ;
ALTER TABLE game_results ADD COLUMN IF NOT EXISTS notes TEXT;

-- 2. Update claim_prize RPC
CREATE OR REPLACE FUNCTION claim_prize(p_user_id UUID)
RETURNS TABLE (
    success BOOLEAN,
    prize_title VARCHAR,
    error_msg TEXT
) 
LANGUAGE plpgsql
AS $$
DECLARE
    v_campaign_id UUID;
    v_prize_id UUID;
    v_prize_title VARCHAR;
    v_total_weight DECIMAL;
    v_random DECIMAL;
    v_current_weight DECIMAL := 0;
    prize_record RECORD;
BEGIN
    -- Check if user already played
    IF EXISTS (SELECT 1 FROM game_results WHERE user_id = p_user_id) THEN
        RETURN QUERY SELECT false, NULL::VARCHAR, 'Zaten oynadınız.'::TEXT;
        RETURN;
    END IF;

    -- Get active campaign
    SELECT id INTO v_campaign_id 
    FROM campaigns 
    WHERE is_active = true 
    ORDER BY created_at DESC 
    LIMIT 1;

    IF v_campaign_id IS NULL THEN
        RETURN QUERY SELECT false, NULL::VARCHAR, 'Aktif kampanya bulunamadı.'::TEXT;
        RETURN;
    END IF;

    -- Calculate total weight for active prizes with stock > 0
    SELECT COALESCE(SUM(probability), 0) INTO v_total_weight
    FROM prizes
    WHERE campaign_id = v_campaign_id 
      AND stock > 0 
      AND active = true;

    IF v_total_weight = 0 THEN
        RETURN QUERY SELECT false, NULL::VARCHAR, 'Ödül stoğu tükendi veya aktif ödül yok.'::TEXT;
        RETURN;
    END IF;

    -- Select random value between 0 and total_weight
    v_random := random() * v_total_weight;

    -- Loop through available prizes to find the winner
    FOR prize_record IN 
        SELECT id, title, probability 
        FROM prizes 
        WHERE campaign_id = v_campaign_id 
          AND stock > 0 
          AND active = true
    LOOP
        v_current_weight := v_current_weight + prize_record.probability;
        IF v_random <= v_current_weight THEN
            v_prize_id := prize_record.id;
            v_prize_title := prize_record.title;
            EXIT;
        END IF;
    END LOOP;

    -- Fallback if floating point issues occur (should be extremely rare)
    IF v_prize_id IS NULL THEN
        SELECT id, title INTO v_prize_id, v_prize_title
        FROM prizes
        WHERE campaign_id = v_campaign_id AND stock > 0 AND active = true
        LIMIT 1;
    END IF;

    -- Decrement stock and insert result atomically
    UPDATE prizes SET stock = stock - 1 WHERE id = v_prize_id;

    BEGIN
        INSERT INTO game_results (user_id, campaign_id, prize_id, created_at, delivery_status)
        VALUES (p_user_id, v_campaign_id, v_prize_id, NOW(), 'Bekliyor');
    EXCEPTION WHEN unique_violation THEN
        -- Handle race condition where user calls this twice in parallel
        RETURN QUERY SELECT false, NULL::VARCHAR, 'Zaten oynadınız.'::TEXT;
        RETURN;
    END;

    RETURN QUERY SELECT true, v_prize_title, NULL::TEXT;
END;
$$;

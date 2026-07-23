-- 20260723_initial_schema.sql
-- Initial migration to create tables for the MVP database architecture.

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone VARCHAR(50) UNIQUE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT FALSE,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_campaign_dates CHECK (ends_at > starts_at)
);

CREATE TABLE prizes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID NOT NULL,
    title VARCHAR(255) NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0,
    probability DECIMAL(5,4) NOT NULL DEFAULT 0.0000,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_prize_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
    CONSTRAINT chk_prize_stock CHECK (stock >= 0),
    CONSTRAINT chk_prize_probability CHECK (probability >= 0 AND probability <= 1)
);

CREATE TABLE game_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    campaign_id UUID NOT NULL,
    prize_id UUID NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_result_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_result_campaign FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE,
    CONSTRAINT fk_result_prize FOREIGN KEY (prize_id) REFERENCES prizes(id) ON DELETE RESTRICT
);

CREATE INDEX idx_campaigns_status_dates ON campaigns(is_active, starts_at, ends_at);
CREATE INDEX idx_prizes_campaign_id ON prizes(campaign_id);
CREATE INDEX idx_game_results_campaign_id ON game_results(campaign_id);
CREATE INDEX idx_game_results_prize_id ON game_results(prize_id);

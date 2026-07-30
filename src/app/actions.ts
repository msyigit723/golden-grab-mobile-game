'use server';

import { cookies } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/server';
import { verifyToken } from '@/lib/auth';

const SESSION_COOKIE = 'gg_phone_session';



export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function claimPrize() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  
  if (!token) {
    return { error: 'Oturum bulunamadı. Lütfen giriş yapın.' };
  }
  
  const userId = await verifyToken(token);
  if (!userId) {
    return { error: 'Geçersiz oturum. Lütfen tekrar giriş yapın.' };
  }

  let supabase;
  try {
    supabase = createAdminClient();
  } catch (err: unknown) {
    if (err instanceof Error && err.message?.includes('missing')) {
      return { error: 'Sunucu yapılandırması eksik (.env).' };
    }
    return { error: 'Veritabanı bağlantısı kurulamadı.' };
  }

  // Call the database RPC which handles all business logic (campaign check, stock check, probability, insert, etc.)
  const { data, error } = await supabase.rpc('claim_prize', { p_user_id: userId });

  if (error) {
    console.error('RPC Error:', error);
    return { error: 'Sistem hatası. Lütfen daha sonra tekrar deneyin.' };
  }

  // The RPC returns a single row with { success, prize_title, error_msg }
  const result = data?.[0];

  if (!result || !result.success) {
    return { error: result?.error_msg || 'Bilinmeyen bir hata oluştu.' };
  }

  return { success: true, prizeTitle: result.prize_title };
}

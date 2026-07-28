'use server';

import { cookies } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/server';

const SESSION_COOKIE = 'gg_phone_session';

export async function loginWithPhone(formData: FormData) {
  const phone = formData.get('phone') as string;
  if (!phone || phone.trim() === '') {
    return { error: 'Telefon numarası zorunludur.' };
  }

  let supabase;
  try {
    supabase = createAdminClient();
  } catch (err: any) {
    if (err.message?.includes('missing')) {
      return { error: 'Sunucu yapılandırması eksik (.env). Lütfen yöneticinizle iletişime geçin.' };
    }
    return { error: 'Veritabanı bağlantısı kurulamadı.' };
  }

  // Upsert user
  const { data: user, error: userError } = await supabase
    .from('users')
    .select('id')
    .eq('phone', phone)
    .maybeSingle();

  let userId = user?.id;

  if (!userId) {
    const { data: newUser, error: insertError } = await supabase
      .from('users')
      .insert({ phone })
      .select('id')
      .single();

    if (insertError) {
      console.error('Insert user error:', insertError);
      return { error: 'Kayıt sırasında bir hata oluştu.' };
    }
    userId = newUser.id;
  }

  // Set highly secure cookie
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 365, // 1 year
  });

  return { success: true };
}

export async function logout() {
  (await cookies()).delete(SESSION_COOKIE);
}

export async function claimPrize() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE)?.value;
  if (!userId) {
    return { error: 'Oturum bulunamadı. Lütfen giriş yapın.' };
  }

  let supabase;
  try {
    supabase = createAdminClient();
  } catch (err: any) {
    if (err.message?.includes('missing')) {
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

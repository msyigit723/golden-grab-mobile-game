import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/server';
import { signToken } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const phone = body.phone as string;
    
    console.log('✓ API received request');

    if (!phone || phone.length !== 10 || !phone.startsWith('5')) {
      return NextResponse.json({ error: 'Geçersiz telefon numarası.' }, { status: 400 });
    }

    const supabase = createAdminClient();

    // Check if user exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('phone', phone)
      .maybeSingle();

    let userId = existingUser?.id;

    if (userId) {
      console.log('✓ user found');
    } else {
      // Create new user
      const { data: newUser, error: insertError } = await supabase
        .from('users')
        .insert({ phone })
        .select('id')
        .single();

      if (insertError || !newUser) {
        throw new Error('User creation failed');
      }
      userId = newUser.id;
      console.log('✓ user created');
    }

    const token = await signToken(userId);

    const cookieStore = await cookies();
    cookieStore.set('gg_phone_session', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });

    console.log('✓ cookie written');

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('API Error:', err);
    return NextResponse.json({ error: 'Sunucu hatası.' }, { status: 500 });
  }
}

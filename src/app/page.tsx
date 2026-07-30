import { cookies } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/server';
import { verifyToken } from '@/lib/auth';
import GameComponent from '@/game';
import LoginForm from '@/components/ui/LoginForm';
import ResultScreen from '@/components/ui/ResultScreen';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('gg_phone_session');
  const token = sessionCookie?.value;

  let userId: string | null = null;
  if (token) {
    userId = await verifyToken(token);
  }

  if (!userId) {
    return <LoginForm />;
  }

  console.log('✓ page sees cookie');

  const supabase = createAdminClient();

  const { data: result } = await supabase
    .from('game_results')
    .select('prizes(title)')
    .eq('user_id', userId)
    .maybeSingle();

  if (result) {
    const prizeTitle = (result.prizes as { title?: string })?.title || 'Sürpriz Hediye';
    return <ResultScreen prizeTitle={prizeTitle} />;
  }

  console.log('✓ GameComponent rendered');
  return <GameComponent />;
}
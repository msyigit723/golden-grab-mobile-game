import { cookies } from 'next/headers';
import { createAdminClient } from '@/lib/supabase/server';
import GameComponent from '@/game';
import LoginForm from '@/components/ui/LoginForm';
import ResultScreen from '@/components/ui/ResultScreen';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const SESSION_COOKIE = 'gg_phone_session';
  const cookieStore = await cookies();
  const userId = cookieStore.get(SESSION_COOKIE)?.value;

  if (!userId) {
    return <LoginForm />;
  }

  const supabase = createAdminClient();

  // Check if user already played
  const { data: result } = await supabase
    .from('game_results')
    .select(`
      id,
      prizes ( title )
    `)
    .eq('user_id', userId)
    .maybeSingle();

  if (result) {
    // Supabase nested relation typing workaround for generic ANY
    const prizeTitle = (result.prizes as any)?.title || 'Sürpriz Hediye';
    return <ResultScreen prizeTitle={prizeTitle} />;
  }

  return <GameComponent />;
}

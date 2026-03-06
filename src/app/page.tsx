import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { isDemo } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  // Demo mode: show landing page
  if (isDemo()) redirect('/landing-zh')

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) {
    redirect('/dashboard')
  } else {
    redirect('/landing-zh')
  }
}

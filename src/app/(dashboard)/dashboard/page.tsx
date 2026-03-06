import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { DashboardOverview } from '@/components/dashboard/overview'
import { isDemo, DEMO_PROFILE, DEMO_PROJECTS } from '@/lib/demo'

export default async function DashboardPage() {
  if (isDemo()) {
    return <DashboardOverview profile={DEMO_PROFILE} projects={DEMO_PROJECTS} />
  }

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  const { data: projects } = await supabase
    .from('projects')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  return <DashboardOverview profile={profile} projects={projects ?? []} />
}

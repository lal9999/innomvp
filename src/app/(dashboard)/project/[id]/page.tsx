import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { ProjectWorkspace } from '@/components/project/workspace'
import { isDemo, getDemoProjectWithRelations, DEMO_PROFILE } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (isDemo()) {
    const project = getDemoProjectWithRelations(id)
    if (!project) redirect('/dashboard')
    return <ProjectWorkspace project={project} tier={DEMO_PROFILE.tier} credits={DEMO_PROFILE.credits} />
  }

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: project, error } = await supabase
    .from('projects')
    .select('*, step_results(*), gate_decisions(*)')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (error || !project) redirect('/dashboard')

  const { data: profile } = await supabase
    .from('profiles')
    .select('tier, credits')
    .eq('id', user.id)
    .single()

  return <ProjectWorkspace project={project} tier={profile?.tier ?? 'free'} credits={profile?.credits ?? 0} />
}

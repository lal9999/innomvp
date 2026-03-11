import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { ProjectWorkspace } from '@/components/project/workspace'
import { isDemo, getDemoProjectWithRelations, DEMO_PROFILE } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  if (isDemo()) {
    // Read project name from cookie (set by client on creation)
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const projectCookie = cookieStore.get(`demo_project_${id}`)
    let nameOverride: string | undefined
    let descOverride: string | undefined
    let modeOverride: 'standard' | 'expert' = 'standard'
    if (projectCookie) {
      try {
        const info = JSON.parse(decodeURIComponent(projectCookie.value))
        nameOverride = info.name
        descOverride = info.description
        if (info.mode === 'expert') modeOverride = 'expert'
      } catch { /* ignore */ }
    }
    const project = { ...getDemoProjectWithRelations(id, nameOverride, descOverride), mode: modeOverride }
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

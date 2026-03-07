import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { GATES, STEPS } from '@/config/steps'
import { GateReview } from '@/components/gate/gate-review'
import { isDemo, getDemoProject, DEMO_PROFILE, getDemoStepResults, getDemoGateDecisions } from '@/lib/demo'

export const dynamic = 'force-dynamic'

export default async function GatePage({
  params,
}: {
  params: Promise<{ id: string; gate: string }>
}) {
  const { id, gate } = await params
  const gateNumber = parseInt(gate, 10)

  if (isNaN(gateNumber) || gateNumber < 1 || gateNumber > 3) {
    redirect(`/project/${id}`)
  }

  if (isDemo()) {
    // Read project name from cookie (set by client on creation)
    const { cookies } = await import('next/headers')
    const cookieStore = await cookies()
    const projectCookie = cookieStore.get(`demo_project_${id}`)
    let nameOverride: string | undefined
    let descOverride: string | undefined
    if (projectCookie) {
      try {
        const info = JSON.parse(decodeURIComponent(projectCookie.value))
        nameOverride = info.name
        descOverride = info.description
      } catch { /* ignore */ }
    }

    const project = getDemoProject(id, nameOverride, descOverride)

    const gates = getDemoGateDecisions(id)
    const gateDecision = gates.find(g => g.gate_number === gateNumber)
    if (!gateDecision || gateDecision.status === 'locked') redirect(`/project/${id}`)

    const gateDef = GATES.find(g => g.number === gateNumber)!
    const prevGate = GATES.find(g => g.number === gateNumber - 1)
    const startStep = prevGate ? prevGate.afterStep + 1 : 1
    const endStep = gateDef.afterStep

    const stepResults = getDemoStepResults(id)
      .filter(sr => sr.step_number >= startStep && sr.step_number <= endStep)
      .map(sr => ({ ...sr, stepDef: STEPS.find(s => s.number === sr.step_number)! }))

    return (
      <GateReview
        project={project}
        gateDef={gateDef}
        gateDecision={gateDecision}
        stepResults={stepResults}
        credits={DEMO_PROFILE.credits}
        tier={DEMO_PROFILE.tier}
      />
    )
  }

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: project } = await supabase
    .from('projects')
    .select('id, name, description, current_step')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!project) redirect('/dashboard')

  const { data: gateDecision } = await supabase
    .from('gate_decisions')
    .select('*')
    .eq('project_id', id)
    .eq('gate_number', gateNumber)
    .single()

  if (!gateDecision || gateDecision.status === 'locked') {
    redirect(`/project/${id}`)
  }

  const gateDef = GATES.find(g => g.number === gateNumber)!
  const prevGate = GATES.find(g => g.number === gateNumber - 1)
  const startStep = prevGate ? prevGate.afterStep + 1 : 1
  const endStep = gateDef.afterStep

  const { data: stepResults } = await supabase
    .from('step_results')
    .select('*')
    .eq('project_id', id)
    .gte('step_number', startStep)
    .lte('step_number', endStep)
    .order('step_number', { ascending: true })

  const { data: profile } = await supabase
    .from('profiles')
    .select('tier, credits')
    .eq('id', user.id)
    .single()

  const enrichedSteps = (stepResults ?? []).map(sr => ({
    ...sr,
    stepDef: STEPS.find(s => s.number === sr.step_number)!,
  }))

  return (
    <GateReview
      project={project}
      gateDef={gateDef}
      gateDecision={gateDecision}
      stepResults={enrichedSteps}
      credits={profile?.credits ?? 0}
      tier={profile?.tier ?? 'free'}
    />
  )
}

import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { TRPCProvider } from '@/lib/trpc/provider'
import { DashboardShell } from '@/components/dashboard/shell'
import { isDemo, DEMO_USER, DEMO_PROFILE } from '@/lib/demo'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  if (isDemo()) {
    return (
      <TRPCProvider>
        <DashboardShell user={DEMO_USER} profile={DEMO_PROFILE}>
          {children}
        </DashboardShell>
      </TRPCProvider>
    )
  }

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return (
    <TRPCProvider>
      <DashboardShell user={user} profile={profile}>
        {children}
      </DashboardShell>
    </TRPCProvider>
  )
}

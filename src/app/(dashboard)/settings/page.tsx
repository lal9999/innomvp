import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'
import { SettingsForm } from '@/components/settings/settings-form'
import { isDemo, DEMO_PROFILE } from '@/lib/demo'

export default async function SettingsPage() {
  if (isDemo()) {
    return <SettingsForm profile={DEMO_PROFILE} />
  }

  const supabase = await createServerSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  return <SettingsForm profile={profile} />
}

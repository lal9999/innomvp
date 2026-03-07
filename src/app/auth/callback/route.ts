import { NextResponse } from 'next/server'
import { createServerSupabase } from '@/lib/supabase/server'
import { isDemo } from '@/lib/demo'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  // Demo mode: redirect directly to target page
  if (isDemo()) {
    return NextResponse.redirect(`${origin}${next}`)
  }

  if (code) {
    const supabase = await createServerSupabase()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=auth_callback_error`)
}

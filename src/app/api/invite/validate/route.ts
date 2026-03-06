import { NextResponse } from 'next/server'

/**
 * Validate invite code for beta registration.
 * Codes are stored in INNOLAB_INVITE_CODES env var (comma-separated).
 * If the env var is empty or not set, invite code is not required (open registration).
 */
export async function POST(req: Request) {
  const { code } = await req.json()

  const codesRaw = process.env.INNOLAB_INVITE_CODES ?? ''
  // If no codes configured, registration is open
  if (!codesRaw.trim()) {
    return NextResponse.json({ valid: true })
  }

  const validCodes = codesRaw.split(',').map(c => c.trim().toUpperCase()).filter(Boolean)
  const input = (code ?? '').trim().toUpperCase()

  if (!input) {
    return NextResponse.json({ valid: false, error: '请输入邀请码' }, { status: 400 })
  }

  if (validCodes.includes(input)) {
    return NextResponse.json({ valid: true })
  }

  return NextResponse.json({ valid: false, error: '邀请码无效或已过期' }, { status: 400 })
}

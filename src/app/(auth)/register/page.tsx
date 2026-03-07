'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Logo } from '@/components/logo'
import { Ticket } from 'lucide-react'

const isClientDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')

export default function RegisterPage() {
  const [inviteCode, setInviteCode] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    // Step 1: Validate invite code
    try {
      const res = await fetch('/api/invite/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: inviteCode }),
      })
      const data = await res.json()
      if (!data.valid) {
        setError(data.error || '邀请码无效')
        setLoading(false)
        return
      }
    } catch {
      setError('邀请码验证失败，请稍后重试')
      setLoading(false)
      return
    }

    // Demo mode: skip Supabase, simulate success
    if (isClientDemo) {
      setSuccess(true)
      setLoading(false)
      return
    }

    // Step 2: Register with Supabase
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setSuccess(true)
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Logo size={48} />
            </div>
            <CardTitle className="text-2xl">{isClientDemo ? '注册成功' : '验证邮箱'}</CardTitle>
            <CardDescription>
              {isClientDemo
                ? '演示模式注册成功，点击下方按钮进入登录页面。'
                : <>我们已向 <span className="font-medium text-foreground">{email}</span> 发送验证链接，请查收邮箱完成注册。</>
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant={isClientDemo ? 'default' : 'outline'} className="w-full" onClick={() => { isClientDemo ? (window.location.href = '/login') : router.push('/login') }}>
              {isClientDemo ? '前往登录' : '返回登录'}
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Logo size={48} />
          </div>
          <CardTitle className="text-2xl">注册 innolab</CardTitle>
          <CardDescription>内测阶段，凭邀请码注册</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleRegister} className="flex flex-col gap-4">
            <div className="space-y-2">
              <Label htmlFor="invite-code" className="flex items-center gap-1.5">
                <Ticket className="h-3.5 w-3.5" />
                邀请码
              </Label>
              <Input
                id="invite-code"
                type="text"
                placeholder="输入内测邀请码"
                value={inviteCode}
                onChange={e => setInviteCode(e.target.value)}
                required
                className="font-mono tracking-wider uppercase"
              />
              <p className="text-xs text-muted-foreground">首批限量 100 位内测用户</p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="name">姓名</Label>
              <Input id="name" type="text" placeholder="你的名字" value={name} onChange={e => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">邮箱</Label>
              <Input id="email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <Input id="password" type="password" placeholder="至少6位" value={password} onChange={e => setPassword(e.target.value)} required minLength={6} />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? '注册中...' : '注册'}
            </Button>
          </form>

          <p className="mt-4 text-center text-sm text-muted-foreground">
            已有账号？{' '}
            <Link href="/login" className="text-primary underline-offset-4 hover:underline">登录</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  )
}

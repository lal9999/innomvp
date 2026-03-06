'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { trpc } from '@/lib/trpc/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

type Profile = {
  id: string
  email: string
  name: string | null
  avatar_url: string | null
  tier: string
  credits: number
}

export function SettingsForm({ profile }: { profile: Profile | null }) {
  const router = useRouter()
  const [name, setName] = useState(profile?.name ?? '')
  const updateMutation = trpc.profile.update.useMutation({
    onSuccess: () => router.refresh(),
  })

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">设置</h1>
        <p className="text-muted-foreground mt-1">管理你的账号信息</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>个人信息</CardTitle>
          <CardDescription>更新你的名称和其他信息</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>邮箱</Label>
            <Input value={profile?.email ?? ''} disabled />
          </div>
          <div className="space-y-2">
            <Label htmlFor="name">名称</Label>
            <Input id="name" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <Button
            onClick={() => updateMutation.mutate({ name })}
            disabled={updateMutation.isPending || name === profile?.name}
          >
            {updateMutation.isPending ? '保存中...' : '保存'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>套餐与积分</CardTitle>
          <CardDescription>查看你的当前套餐和积分余额</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">当前套餐</span>
            <Badge variant="secondary" className="capitalize">{profile?.tier ?? 'free'}</Badge>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">可用积分</span>
            <span className="font-medium">{profile?.credits ?? 0}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

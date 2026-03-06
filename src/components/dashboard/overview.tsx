'use client'

import Link from 'next/link'
import { Plus, ArrowRight, Zap, FolderKanban, Rocket, MessageCircle, Trophy } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PHASES, getPhaseForStep, getStepDef, TIER_LIMITS } from '@/config/steps'

type Profile = {
  id: string
  email: string
  name: string | null
  tier: string
  credits: number
}

type Project = {
  id: string
  name: string
  description: string | null
  current_step: number
  status: string
  created_at: string
}

export function DashboardOverview({ profile, projects }: { profile: Profile | null; projects: Project[] }) {
  const tier = (profile?.tier ?? 'free') as keyof typeof TIER_LIMITS
  const limits = TIER_LIMITS[tier]
  const activeProjects = projects.filter(p => p.status === 'active')

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          欢迎回来，{profile?.name ?? '创新者'}
        </h1>
        <p className="text-muted-foreground mt-1">
          继续你的产品创新旅程
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">活跃项目</CardTitle>
            <FolderKanban className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeProjects.length}</div>
            <p className="text-xs text-muted-foreground">
              上限 {limits.maxProjects === Infinity ? '无限' : limits.maxProjects} 个
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">可用积分</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{profile?.credits ?? 0}</div>
            <p className="text-xs text-muted-foreground">
              MiniMax: 1积分/步  Claude: 5积分/步
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">当前套餐</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">{profile?.tier ?? 'free'}</div>
            <p className="text-xs text-muted-foreground">
              可用步骤 1-{limits.maxStep}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Projects */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">我的项目</h2>
          <Link href="/dashboard/projects">
            <Button variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-1" />
              新建项目
            </Button>
          </Link>
        </div>

        {projects.length === 0 ? (
          <div className="space-y-4">
            {/* Getting started guide */}
            <Card className="border-primary/20 bg-gradient-to-br from-primary/5 via-transparent to-emerald-500/5">
              <CardContent className="pt-6">
                <h3 className="text-base font-semibold mb-4">快速开始你的创新旅程</h3>
                <div className="grid gap-3 md:grid-cols-3">
                  <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 shrink-0">
                      <Rocket className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">1. 创建项目</p>
                      <p className="text-xs text-muted-foreground mt-0.5">描述你的产品想法，AI 会帮你系统化推进</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 shrink-0">
                      <MessageCircle className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">2. 与 AI 教练对话</p>
                      <p className="text-xs text-muted-foreground mt-0.5">每一步都有专业框架引导，提取关键共识</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-lg border bg-card p-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 shrink-0">
                      <Trophy className="h-4 w-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">3. 通过 Gate 审查</p>
                      <p className="text-xs text-muted-foreground mt-0.5">AI 生成可视化报告，做出 Go/Pivot/Stop 决策</p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 text-center">
                  <Link href="/dashboard/projects">
                    <Button size="lg">
                      <Plus className="h-4 w-4 mr-1.5" />
                      创建第一个项目
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {projects.slice(0, 4).map(project => {
              const clampedStep = Math.min(project.current_step, 24)
              const phase = getPhaseForStep(clampedStep)
              const step = getStepDef(clampedStep)
              const isCompleted = project.current_step > 24
              return (
                <Link key={project.id} href={`/project/${project.id}`}>
                  <Card className="hover:border-primary/30 transition-colors cursor-pointer">
                    <CardContent className="pt-5">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-medium">{project.name}</h3>
                          {project.description && (
                            <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">{project.description}</p>
                          )}
                        </div>
                        <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
                      </div>
                      <div className="flex items-center gap-2 mt-3">
                        <Badge variant="secondary" style={{ borderColor: phase.color, color: phase.color }}>
                          {phase.nameZh}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {isCompleted ? '已完成全部24步' : `第${project.current_step}步 · ${step.nameZh}`}
                        </span>
                      </div>
                      {/* Progress bar */}
                      <div className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.min((project.current_step / 24) * 100, 100)}%`,
                            background: `linear-gradient(90deg, #4ADE80, ${phase.color})`,
                          }}
                        />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              )
            })}
          </div>
        )}
      </div>

      {/* Phase overview */}
      <div>
        <h2 className="text-lg font-semibold mb-4">24步方法论</h2>
        <div className="grid gap-2 md:grid-cols-3 lg:grid-cols-6">
          {PHASES.map(phase => (
            <Card key={phase.number} className="text-center">
              <CardContent className="pt-4 pb-3">
                <div
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-sm font-bold mb-2"
                  style={{ backgroundColor: phase.color + '20', color: phase.color }}
                >
                  {phase.number}
                </div>
                <p className="text-sm font-medium">{phase.nameZh}</p>
                <p className="text-xs text-muted-foreground">{phase.name}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  步骤 {phase.steps[0]}-{phase.steps[phase.steps.length - 1]}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}

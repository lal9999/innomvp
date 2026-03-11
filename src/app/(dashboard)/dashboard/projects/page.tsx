'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Plus, FolderKanban, Trash2, MoreHorizontal } from 'lucide-react'
import { trpc } from '@/lib/trpc/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getPhaseForStep, getStepDef, EXPERT_STEPS, TIER_FEATURES, type TierName } from '@/config/steps'
import { DEMO_PROJECTS, DEMO_PROFILE } from '@/lib/demo'

const isClientDemo = !process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL.includes('placeholder')

const PROJECT_TEMPLATES = [
  { label: '消费科技', name: '智能家居助手', desc: '基于AI的家居场景自动化产品' },
  { label: '健康医疗', name: '健康管理平台', desc: '面向个人的健康数据追踪与建议' },
  { label: 'SaaS工具', name: 'AI效率工具', desc: '面向企业的AI驱动效率提升工具' },
  { label: '教育科技', name: '智能学习助手', desc: '个性化学习路径推荐与辅导' },
]

function getDemoProjectsWithLocal() {
  const stored = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('innolab-demo-projects') || '[]') : []
  return [...DEMO_PROJECTS, ...stored]
}

export default function ProjectsPage() {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [projectMode, setProjectMode] = useState<'standard' | 'expert'>('standard')
  const tier = isClientDemo ? DEMO_PROFILE.tier : 'free' // TODO: get from real profile
  const tierFeatures = TIER_FEATURES[tier as TierName]
  const expertAllowed = tierFeatures?.expertTrack ?? false
  const maxProjects = tierFeatures?.maxProjects ?? 1
  const [localProjects, setLocalProjects] = useState(DEMO_PROJECTS as typeof DEMO_PROJECTS)

  // Load localStorage projects on mount (demo mode only)
  useEffect(() => {
    if (isClientDemo) {
      setLocalProjects(getDemoProjectsWithLocal())
    }
  }, [])

  const { data: trpcProjects, refetch } = trpc.project.list.useQuery(undefined, {
    enabled: !isClientDemo,
  })
  const projects = isClientDemo ? localProjects : trpcProjects
  const createMutation = trpc.project.create.useMutation({
    onSuccess: (data) => {
      setOpen(false)
      setName('')
      setDescription('')
      refetch()
      router.push(`/project/${data.id}`)
    },
  })
  const deleteMutation = trpc.project.delete.useMutation({
    onSuccess: () => refetch(),
  })

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    if (isClientDemo) {
      const id = crypto.randomUUID()
      // Store project info in cookie so server component can read it
      document.cookie = `demo_project_${id}=${encodeURIComponent(JSON.stringify({ name, description: description || null, mode: projectMode }))}; path=/; max-age=31536000`
      // Store in localStorage for project list
      const stored = JSON.parse(localStorage.getItem('innolab-demo-projects') || '[]')
      stored.push({ id, name, description: description || null, mode: projectMode, current_step: 1, status: 'active', created_at: new Date().toISOString(), updated_at: new Date().toISOString() })
      localStorage.setItem('innolab-demo-projects', JSON.stringify(stored))
      setOpen(false)
      window.location.href = `/project/${id}`
      return
    }
    createMutation.mutate({ name, description: description || undefined })
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">我的项目</h1>
          <p className="text-muted-foreground mt-1">管理你的产品创新项目</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button disabled={(projects?.length ?? 0) >= maxProjects}>
              <Plus className="h-4 w-4 mr-1" />
              {(projects?.length ?? 0) >= maxProjects ? `已达上限（${maxProjects}个）` : '新建项目'}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>创建新项目</DialogTitle>
              <DialogDescription>
                {projectMode === 'expert' ? '开始一个 6 步专家快车道之旅' : '开始一个新的 24 步产品创新旅程'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              {/* Quick templates */}
              <div className="space-y-2">
                <Label className="text-xs text-muted-foreground">快速选择模板</Label>
                <div className="flex flex-wrap gap-1.5">
                  {PROJECT_TEMPLATES.map(t => (
                    <button
                      key={t.label}
                      type="button"
                      onClick={() => { setName(t.name); setDescription(t.desc) }}
                      className="text-xs px-2.5 py-1 rounded-full border bg-card text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors"
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="project-name">项目名称</Label>
                <Input
                  id="project-name"
                  placeholder="例如：BrewMind 智能咖啡"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="project-desc">描述（可选）</Label>
                <Input
                  id="project-desc"
                  placeholder="简要描述你的产品方向"
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                />
              </div>
              {/* Mode selector (flagship+ only) */}
              {expertAllowed && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">项目模式</Label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setProjectMode('standard')}
                      className={`flex-1 rounded-lg border p-3 text-left transition-colors ${
                        projectMode === 'standard' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground/30'
                      }`}
                    >
                      <p className="text-sm font-medium">完整 24 步</p>
                      <p className="text-xs text-muted-foreground mt-0.5">适合深度探索</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setProjectMode('expert')}
                      className={`flex-1 rounded-lg border p-3 text-left transition-colors ${
                        projectMode === 'expert' ? 'border-primary bg-primary/5' : 'hover:border-muted-foreground/30'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-medium">专家快车道 6 步</p>
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0">旗舰</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">适合快速验证</p>
                    </button>
                  </div>
                </div>
              )}
              {createMutation.error && (
                <p className="text-sm text-destructive">{createMutation.error.message}</p>
              )}
              <Button type="submit" className="w-full" disabled={createMutation.isPending}>
                {createMutation.isPending ? '创建中...' : '创建项目'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {!projects || projects.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <FolderKanban className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-lg font-medium mb-1">还没有项目</p>
            <p className="text-muted-foreground mb-6">创建第一个项目，开始你的产品创新之旅</p>
            <Button onClick={() => setOpen(true)}>
              <Plus className="h-4 w-4 mr-1" />
              创建第一个项目
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map(project => {
            const isExpert = (project as { mode?: string }).mode === 'expert'
            const maxStepForMode = isExpert ? 6 : 24
            const clampedStep = Math.min(project.current_step, maxStepForMode)
            const phase = getPhaseForStep(isExpert ? EXPERT_STEPS.find(s => s.number === clampedStep)?.phase ?? 1 : clampedStep <= 24 ? clampedStep : 24)
            const step = isExpert ? EXPERT_STEPS.find(s => s.number === clampedStep) : getStepDef(clampedStep <= 24 ? clampedStep : 24)
            const isCompleted = project.current_step > maxStepForMode
            return (
              <Card key={project.id} className="group relative hover:border-primary/30 transition-colors">
                <Link href={`/project/${project.id}`}>
                  <CardContent className="pt-5 pb-4">
                    <div className="flex items-start justify-between pr-8">
                      <div>
                        <h3 className="font-medium">{project.name}</h3>
                        {project.description && (
                          <p className="text-sm text-muted-foreground mt-0.5 line-clamp-2">{project.description}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <Badge variant="secondary" style={{ borderColor: phase.color, color: phase.color }}>
                        P{phase.number} {phase.nameZh}
                      </Badge>
                      {isExpert && <Badge variant="outline" className="text-[10px] px-1.5 py-0">快车道</Badge>}
                      <span className="text-xs text-muted-foreground">
                        {isCompleted ? (isExpert ? '已完成全部6步' : '已完成全部24步') : `第${project.current_step}步 · ${step?.nameZh ?? ''}`}
                      </span>
                    </div>
                    <div className="mt-3 h-1.5 bg-muted rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.min((project.current_step / maxStepForMode) * 100, 100)}%`,
                          background: `linear-gradient(90deg, #4ADE80, ${phase.color})`,
                        }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {new Date(project.created_at).toLocaleDateString('zh-CN')}
                    </p>
                  </CardContent>
                </Link>
                {/* Actions dropdown */}
                <div className="absolute top-4 right-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => {
                          if (confirm('确定删除该项目？此操作不可撤销。')) {
                            if (isClientDemo) {
                              const stored = JSON.parse(localStorage.getItem('innolab-demo-projects') || '[]')
                              const filtered = stored.filter((p: { id: string }) => p.id !== project.id)
                              localStorage.setItem('innolab-demo-projects', JSON.stringify(filtered))
                              document.cookie = `demo_project_${project.id}=; path=/; max-age=0`
                              setLocalProjects(getDemoProjectsWithLocal())
                            } else {
                              deleteMutation.mutate({ id: project.id })
                            }
                          }
                        }}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        删除
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}

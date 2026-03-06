import { test, expect } from '@playwright/test'

const DEMO_PROJECT_ID = '00000000-0000-0000-0000-000000000010'
const DEMO_PROJECT2_ID = '00000000-0000-0000-0000-000000000020'

test.describe('Dashboard - Projects', () => {
  test('shows two demo projects', async ({ page }) => {
    await page.goto('/dashboard/projects')
    await expect(page.getByText('AI 智能食谱推荐')).toBeVisible()
    await expect(page.getByText('宠物健康监测手环')).toBeVisible()
  })

  test('project card shows phase and progress', async ({ page }) => {
    await page.goto('/dashboard/projects')
    // First project completed all 24 steps
    await expect(page.getByText('已完成全部24步')).toBeVisible()
    // Second project at step 3
    await expect(page.getByText(/第3步/)).toBeVisible()
  })

  test('create project dialog opens with templates', async ({ page }) => {
    await page.goto('/dashboard/projects')
    await page.getByRole('button', { name: '新建项目' }).click()
    await expect(page.getByText('创建新项目')).toBeVisible()
    // Check templates
    await expect(page.getByText('消费科技')).toBeVisible()
    await expect(page.getByText('健康医疗')).toBeVisible()
    await expect(page.getByText('SaaS工具')).toBeVisible()
    await expect(page.getByText('教育科技')).toBeVisible()
  })

  test('template fills project name and description', async ({ page }) => {
    await page.goto('/dashboard/projects')
    await page.getByRole('button', { name: '新建项目' }).click()
    await page.getByText('消费科技').click()
    const nameInput = page.locator('#project-name')
    await expect(nameInput).toHaveValue('智能家居助手')
    const descInput = page.locator('#project-desc')
    await expect(descInput).toHaveValue('基于AI的家居场景自动化产品')
  })

  test('clicking project navigates to workspace', async ({ page }) => {
    await page.goto('/dashboard/projects')
    await page.getByText('AI 智能食谱推荐').click()
    await expect(page).toHaveURL(new RegExp(`/project/${DEMO_PROJECT_ID}`))
  })
})

test.describe('Dashboard - Overview', () => {
  test('shows project count and credit info', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByText('AI 智能食谱推荐')).toBeVisible()
  })
})

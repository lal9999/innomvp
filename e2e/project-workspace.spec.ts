import { test, expect } from '@playwright/test'

const DEMO_PROJECT_ID = '00000000-0000-0000-0000-000000000010'
const DEMO_PROJECT2_ID = '00000000-0000-0000-0000-000000000020'

test.describe('Project Workspace - Completed Project', () => {
  test('shows project name and phase info', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}`)
    await expect(page.getByText('AI 智能食谱推荐')).toBeVisible()
  })

  test('shows phases section', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}`)
    // At least Phase 1 should be visible
    await expect(page.locator('body')).toContainText('Discover')
  })
})

test.describe('Project Workspace - In Progress Project', () => {
  test('shows current step highlighted', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT2_ID}`)
    await expect(page.getByText(/第3步/)).toBeVisible()
  })

  test('shows gate countdown', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT2_ID}`)
    await expect(page.locator('body')).toContainText(/Gate/)
  })

  test('step links navigate correctly', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT2_ID}`)
    // Find a link to a step page
    const stepLink = page.locator(`a[href*="/project/${DEMO_PROJECT2_ID}/step/"]`).first()
    await stepLink.click()
    await expect(page).toHaveURL(new RegExp(`/project/${DEMO_PROJECT2_ID}/step/\\d+`))
  })
})

test.describe('Step Workspace', () => {
  test('step 1 shows demo conversation', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/step/1`)
    await expect(page.getByText(/趋势分析/)).toBeVisible()
    await expect(page.getByText(/AI食谱推荐/)).toBeVisible()
  })

  test('step workspace shows coach/consultant toggle buttons', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/step/1`)
    await expect(page.getByRole('button', { name: '教练' })).toBeVisible()
    await expect(page.getByRole('button', { name: '顾问' })).toBeVisible()
  })

  test('step workspace shows consensus sidebar on desktop', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/step/1`)
    await expect(page.getByText('共识关键词')).toBeVisible()
  })

  test('empty step shows bot guidance', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT2_ID}/step/3`)
    await expect(page.getByText(/AI 教练准备就绪/)).toBeVisible()
  })

  test('invalid step redirects to project', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/step/0`)
    await expect(page).toHaveURL(new RegExp(`/project/${DEMO_PROJECT_ID}$`))
  })

  test('step 25 redirects to project', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/step/25`)
    await expect(page).toHaveURL(new RegExp(`/project/${DEMO_PROJECT_ID}$`))
  })
})

test.describe('Previous Step Insights', () => {
  test('step 2+ shows previous step insights', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/step/5`)
    await expect(page.getByText('前置步骤成果')).toBeVisible()
  })
})

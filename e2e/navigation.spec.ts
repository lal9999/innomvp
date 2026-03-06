import { test, expect } from '@playwright/test'

test.describe('Navigation & Routing', () => {
  test('root page loads successfully', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.status()).toBeLessThan(400)
  })

  test('dashboard loads with demo projects', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByText('AI 智能食谱推荐')).toBeVisible()
  })

  test('pricing page loads', async ({ page }) => {
    await page.goto('/pricing')
    // Pricing page should have pricing tiers
    await expect(page.locator('body')).toContainText(/premium|Premium|定价/)
  })

  test('login page loads', async ({ page }) => {
    const response = await page.goto('/login')
    expect(response?.status()).toBeLessThan(400)
    // In demo mode, login page may show form or redirect
    await expect(page.locator('body')).not.toBeEmpty()
  })

  test('register page loads', async ({ page }) => {
    const response = await page.goto('/register')
    expect(response?.status()).toBeLessThan(400)
    await expect(page.locator('body')).not.toBeEmpty()
  })
})

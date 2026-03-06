import { test, expect } from '@playwright/test'

const DEMO_PROJECT_ID = '00000000-0000-0000-0000-000000000010'
const DEMO_PROJECT2_ID = '00000000-0000-0000-0000-000000000020'

test.describe('Gate Review - Passed Gate', () => {
  test('gate 1 shows passed status', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/gate/1`)
    await expect(page.getByText(/GO/)).toBeVisible()
  })

  test('gate 1 shows artifacts', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/gate/1`)
    await expect(page.locator('body')).toContainText('机会全景图')
  })

  test('gate 3 shows heading', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/gate/3`)
    await expect(page.getByRole('heading', { name: /GATE 3/ })).toBeVisible()
  })

  test('invalid gate redirects', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/gate/0`)
    await expect(page).toHaveURL(new RegExp(`/project/${DEMO_PROJECT_ID}$`))
  })

  test('gate 4 redirects', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT_ID}/gate/4`)
    await expect(page).toHaveURL(new RegExp(`/project/${DEMO_PROJECT_ID}$`))
  })
})

test.describe('Gate Review - Locked Gate', () => {
  test('locked gate redirects to project', async ({ page }) => {
    await page.goto(`/project/${DEMO_PROJECT2_ID}/gate/1`)
    await expect(page).toHaveURL(new RegExp(`/project/${DEMO_PROJECT2_ID}$`))
  })
})

import { test, expect, type Page } from '@playwright/test'

function trackErrors(page: Page) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('response', (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`) })
  return errors
}

const ROUTES = ['#/', '#/dashboard', '#/roadmap', '#/diagnostic', '#/courses', '#/courses/m03', '#/lesson/m03-intuition', '#/playground', '#/playground/function-explorer', '#/playground/limit', '#/playground/derivative', '#/practice', '#/mistakes', '#/review', '#/resources', '#/tutor', '#/settings', '#/about', '#/formula', '#/python', '#/applications', '#/exam']

test('所有頁面可載入、無 Console 錯誤與 404 資源', async ({ page }) => {
  const errors = trackErrors(page)
  for (const r of ROUTES) {
    await page.goto(r)
    await expect(page.locator('main h1').first()).toBeVisible()
  }
  expect(errors).toEqual([])
})

test('深層連結重新整理後仍正常（HashRouter）', async ({ page }) => {
  await page.goto('#/lesson/m04-chain')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('鏈鎖律')
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('鏈鎖律')
  await expect(page.locator('.katex').first()).toBeVisible()
})

test('作答：錯誤 → 錯題本；重新整理後紀錄保留', async ({ page }) => {
  await page.goto('#/lesson/m03-intuition')
  await page.getByPlaceholder(/例如 3/).fill('8')
  await page.getByRole('button', { name: '送出答案' }).click()
  await expect(page.getByRole('status').filter({ hasText: '答案不正確' })).toBeVisible()
  await page.goto('#/mistakes')
  await page.reload()
  await expect(page.getByText('你上次的答案')).toBeVisible()
  await page.goto('#/dashboard')
  await expect(page.getByText('錯題本').first()).toBeVisible()
})

test('三階段提示與完整詳解', async ({ page }) => {
  await page.goto('#/lesson/m04-rules')
  for (const n of [1, 2, 3]) await page.getByRole('button', { name: `提示 ${n}/3` }).click()
  await page.getByRole('button', { name: '查看完整詳解' }).click()
  await expect(page.getByRole('region', { name: '完整詳解' })).toBeVisible()
})

test('數學式答案辨識等價形式', async ({ page }) => {
  await page.goto('#/practice?module=m04')
  await page.getByLabel('課程').selectOption('m04-chain') // 第一題為 m04-q015：d/dx sin(3x)
  await page.getByPlaceholder(/例如 2x/).fill('cos(3x)*3')
  await page.getByRole('button', { name: '送出答案' }).click()
  await expect(page.getByRole('status').filter({ hasText: '正確' })).toBeVisible()
})

test('微分實驗室：顯示切線斜率', async ({ page }) => {
  await page.goto('#/playground/derivative')
  await expect(page.getByText(/切線斜率 f′\(x₀\) ≈/)).toContainText('2')
  await expect(page.getByRole('img', { name: /微分實驗室/ })).toBeVisible()
})

test('匯出備份包含正確格式', async ({ page }) => {
  await page.goto('#/settings')
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /匯出為 JSON/ }).click()])
  const path = await download.path()
  const fs = await import('node:fs')
  const json = JSON.parse(fs.readFileSync(path, 'utf8'))
  expect(json.app).toBe('calculus-lab')
  expect(json.schemaVersion).toBe(2)
})

import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'

const url = process.env.DSH_TEST_URL
if (!url || new URL(url).hostname !== '127.0.0.1') throw Error('Expected a local DSH_TEST_URL')
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  for (const [locale, title, market, installed] of [
    ['en-US', 'Skill Manager', 'Skill Market', 'Installed'],
    ['zh-CN', '技能管理', '技能市场', '已安装'],
  ]) {
    const page = await browser.newPage({ locale })
    page.setDefaultTimeout(15000)
    page.on('pageerror', e => console.error(e.message.slice(0, 200)))
    try {
      await page.goto(url)
      await page.locator('[data-slot="settings.launcher"]').first().waitFor()
      await page.keyboard.press('Control+Alt+,')
      const dialog = page.locator('[data-shortcut-modal="settings"]')
      await dialog.getByText(title, { exact: true }).first().click()
      const tab = name => dialog.getByRole('tab', { name, exact: true })
      await tab(market).waitFor()
      assert.equal(await tab(market).getAttribute('aria-selected'), 'true')
      await tab(installed).click()
      await dialog.getByRole('tabpanel', { name: installed }).waitFor()
      await page.keyboard.press('ArrowLeft')
      await dialog.getByRole('tabpanel', { name: market }).waitFor()
      console.log(locale, 'settings navigation and tabs OK')
    } catch (error) {
      console.error((await page.locator('body').innerText()).slice(0, 650))
      throw error
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}

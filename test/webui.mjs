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
    page.setDefaultTimeout(35000)
    page.on('pageerror', e => console.error(e.message.slice(0, 200)))
    try {
      page.on('response', r => {
        if (r.url().includes('/skills-manager/')) console.log(locale, r.status(), new URL(r.url()).pathname)
      })
      await page.goto(url)
      await page.locator('[data-slot="settings.launcher"]').first().waitFor()
      const notice = page.getByText(/^(Preview Notice|预览版说明)$/)
      if (await notice.isVisible() || await notice.waitFor({ timeout: locale === 'en-US' && process.env.DSH_TEST_MUTATIONS === '1' ? 35000 : 4500 }).then(() => true, () => false)) {
        await page.getByRole('button', { name: /^(Continue|继续)$/ }).click()
        await notice.waitFor({ state: 'hidden' })
      }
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
      const zh = locale === 'zh-CN'
      const input = dialog.getByRole('searchbox')
      await input.fill('find-skills')
      await input.press('Enter')
      const link = dialog.locator('a[href="https://www.skills.sh/vercel-labs/skills/find-skills"]')
      await link.waitFor({ timeout: 25000 })
      const text = await link.locator('..').innerText()
      assert.match(text, /vercel-labs\/skills/)
      assert.match(text, /discover|find and install/i)
      assert.match(text, zh ? /安装量/ : /Installs/)
      if (process.env.DSH_TEST_MUTATIONS === '1') {
        const card = link.locator('..')
        const click = (name) => card.getByRole('button', { name, exact: true }).click()
        await click(zh ? '安装' : 'Install')
        await click(zh ? '确认覆盖' : 'Confirm install')
        await card.getByText(zh ? '已安装 · DSH 已识别' : 'Installed · verified in DSH').waitFor()
        await click(zh ? '安装' : 'Install')
        await card.getByRole('button', { name: zh ? '确认覆盖' : 'Confirm overwrite' }).waitFor()
        await click(zh ? '取消' : 'Cancel')
        console.log(locale, 'install verified by DSH and duplicate cancelled')
      }
      let release
      const gate = new Promise(resolve => { release = resolve })
      let attempt = 0
      await page.route('**/skills-manager/search?*', async route => {
        if (++attempt === 1) {
          await gate
          return route.fulfill({ json: [] })
        }
        if (attempt === 2) return route.abort()
        return route.fulfill({ json: [] })
      })
      await input.fill('no-results')
      await input.press('Enter')
      await dialog.getByText(zh ? '正在搜索…' : 'Searching…').waitFor()
      release()
      const empty = dialog.getByText(zh ? '未找到匹配技能' : 'No matching skills', { exact: false })
      await empty.waitFor()
      await input.press('Enter')
      await dialog.getByRole('button', { name: zh ? '重试' : 'Retry' }).click()
      await empty.waitFor()
      console.log(locale, 'live search, loading, empty, network failure and retry OK')
      await tab(installed).click()
      const panel = dialog.getByRole('tabpanel', { name: installed })
      if (process.env.DSH_TEST_FIXTURES === '1') {
        await panel.getByText('team/repo', { exact: true }).waitFor()
        await panel.getByText(zh ? '来源未知' : 'Unknown source', { exact: true }).waitFor()
        assert.equal(await panel.getByText('example', { exact: true }).count(), 2)
        await panel.getByRole('button', { name: zh ? '刷新' : 'Refresh' }).click()
        await panel.getByText('team/repo', { exact: true }).waitFor()
      }
      if (process.env.DSH_TEST_MUTATIONS === '1') {
        const skill = panel.getByRole('article').filter({ hasText: 'find-skills/SKILL.md' })
        await skill.getByRole('button', { name: zh ? '检查更新' : 'Check for updates' }).click()
        await skill.getByText(zh ? '已是最新' : 'Up to date', { exact: true }).waitFor()
        const manual = panel.getByRole('article').filter({ hasText: 'two.md' })
        await manual.getByRole('textbox').fill('https://wrong.invalid/example')
        await manual.getByRole('button', { name: zh ? '核对来源' : 'Review source' }).click()
        await manual.getByText(zh ? /链接无效/ : /Invalid link/).waitFor()
        console.log(locale, 'live version check and source validation OK')
        const uninstall = zh ? '卸载' : 'Uninstall'
        const remove = async (label, cancel) => {
          const row = panel.getByRole('article').filter({ hasText: label })
          await row.getByRole('button', { name: uninstall, exact: true }).click()
          const confirm = row.getByRole('button', { name: zh ? '确认卸载' : 'Confirm uninstall' })
          await confirm.waitFor()
          if (cancel) {
            await row.getByRole('button', { name: zh ? '取消' : 'Cancel' }).click()
            await confirm.waitFor({ state: 'hidden' })
            await row.waitFor()
          } else {
            await confirm.click()
            await row.waitFor({ state: 'hidden' })
            await panel.getByText('team/repo', { exact: true }).waitFor()
            assert.equal(await row.count(), 0)
          }
        }
        await remove('find-skills/SKILL.md', true)
        await remove('two.md', true)
        if (zh) {
          await remove('find-skills/SKILL.md', false)
          await remove('two.md', false)
          assert.equal(await panel.getByText('example', { exact: true }).count(), 1)
        }
        console.log(locale, 'uninstall confirmation and sibling checks OK')
      }
      await page.route('**/skills-manager/installed', route => route.fulfill({ json: [] }))
      await tab(market).click()
      await tab(installed).click()
      await panel.getByText(zh ? '未找到本机技能。' : 'No local skills found.').waitFor()
      console.log(locale, 'installed list and empty state OK')
    } catch (error) {
      console.error((await page.locator('body').innerText()).slice(-550))
      console.error((await page.getByRole("tabpanel").allTextContents()).join(" ").slice(0, 400))
      throw error
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}

import test from 'node:test'
import assert from 'node:assert/strict'
import { search } from '../market.js'

const item = { id: 'vercel-labs/skills/find-skills', name: 'find-skills',
  source: 'vercel-labs/skills', skillId: 'find-skills', installs: 1024 }

test('matches a real search record to its Skills.sh description and link', async () => {
  const rows = await search('  find & use ', async (url, options) => {
    assert.equal(options.redirect, 'error')
    const { origin, pathname, searchParams } = new URL(url)
    assert.equal(origin, 'https://www.skills.sh')
    if (pathname === '/api/search') {
      assert.equal(searchParams.get('q'), 'find & use')
      return Response.json({ skills: [item] })
    }
    assert.equal(pathname, '/' + item.id)
    return new Response('<meta name="description" content="Find &amp; install skills"/>')
  })
  assert.deepEqual(rows, [{ name: item.name, source: item.source, installs: 1024,
    href: 'https://www.skills.sh/' + item.id, description: 'Find & install skills' }])
})
test('no matches, invalid data, and transport errors are distinct', async () => {
  assert.deepEqual(await search('none', async () => Response.json({ skills: [] })), [])
  await assert.rejects(search('offline', async () => { throw Error('offline') }))
  await assert.rejects(search('down', async () => new Response('', { status: 503 })))
  await assert.rejects(search('bad', async () => Response.json({})))
})

test('rejects ambiguous detail URLs before making any second request', async () => {
  let calls = 0
  await assert.rejects(search('bad', async () => {
    calls++
    return Response.json({ skills: [{ ...item, id: '../other' }] })
  }))
  assert.equal(calls, 1)
})

test('a missing summary leaves the correct link and does not hide other results', async () => {
  const rows = await search('find', async url => new URL(url).pathname === '/api/search'
    ? Response.json({ skills: [item, { ...item, source: 'other/repo', id: 'other/repo/find-skills' }] })
    : String(url).includes('/other/') ? new Response('', { status: 404 })
    : new Response('<meta name="description" content="Find it">'))
  assert.deepEqual(rows.map(row => row.description), ['Find it', null])
  assert.equal(rows[1].href, 'https://www.skills.sh/other/repo/find-skills')
})

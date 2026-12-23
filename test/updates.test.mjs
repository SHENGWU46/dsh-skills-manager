import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile, rm, readdir, symlink } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createActions } from '../actions.js'

const id = 'owner/repo/demo'
const check = { action: 'check', scope: 'user', key: 'demo/SKILL.md' }
const body = '---\nname: demo\ndescription: sample\n---\n'
const file = (contents, path = 'SKILL.md') => ({ path, contents })

async function scenario(t, manual = false) {
  const home = await mkdtemp(join(tmpdir(), 'dsh-update-'))
  t.after(() => rm(home, { recursive: true, force: true }))
  const root = join(home, 'skills')
  const f = { root, home, path: join(root, check.key), index: join(root, '.dsh-skills-manager.json'),
    snapshot: { hash: 'v1', files: [file(body + 'one')] }, calls: 0 }
  f.act = createActions({ home, cwd: home, verify: plan => f.verify?.(plan),
    async request(url, options) {
      f.calls++
      assert.equal(url, 'https://www.skills.sh/api/download/' + id)
      assert.equal(options.redirect, 'error')
      return f.respond ? f.respond() : Response.json(f.snapshot)
    } })
  if (manual) {
    await mkdir(join(root, 'demo'), { recursive: true })
    await writeFile(f.path, body + 'manual')
  } else {
    const plan = await f.act({ action: 'install', id })
    await f.act({ token: plan.token })
  }
  return f
}

test('checks two remote versions independently of local edits without changing either baseline', async t => {
  const f = await scenario(t)
  const before = await readFile(f.index, 'utf8')
  assert.equal((await f.act(check)).status, 'current')
  await writeFile(f.path, body + 'local')
  const edited = await f.act(check)
  assert.equal(edited.status, 'current')
  assert.equal(edited.local, 'modified')
  f.snapshot = { hash: 'v2', files: [file(body + 'two')] }
  assert.equal((await f.act(check)).status, 'available')
  f.snapshot.hash = null
  assert.equal((await f.act(check)).status, 'unknown')
  assert.equal(await readFile(f.index, 'utf8'), before)
  assert.equal(await readFile(f.path, 'utf8'), body + 'local')
})
const bind = { ...check, action: 'bind', url: 'https://www.skills.sh/' + id }
test('unknown sources require explicit review, cancellation leaves no record', async t => {
  const f = await scenario(t, true)
  assert.equal((await f.act(check)).status, 'unbound')
  assert.equal(f.calls, 0)
  await assert.rejects(f.act({ ...bind, url: 'https://other.invalid/' + id }))
  assert.equal(f.calls, 0)
  const preview = await f.act(bind)
  assert.equal(preview.source, 'owner/repo')
  await f.act({ token: preview.token, cancel: true })
  assert.deepEqual(await readdir(f.root), ['demo'])
  const next = await f.act(bind)
  await f.act({ token: next.token })
  assert.equal((await f.act(check)).status, 'unknown')
  assert.equal(await readFile(f.path, 'utf8'), body + 'manual')
  const record = JSON.parse(await readFile(f.index, 'utf8')).entries[check.key]
  assert.equal(record.remoteHash, null)
  assert.equal(record.localHash, null)
})

test('distinguishes missing or mismatched sources from unavailable network', async t => {
  const f = await scenario(t)
  f.respond = () => new Response('', { status: 404 })
  await assert.rejects(f.act(check), /source/)
  f.respond = () => { throw new TypeError('fetch failed') }
  await assert.rejects(f.act(check), /network/)
  f.respond = () => new Response('', { status: 503 })
  await assert.rejects(f.act(check), /network/)
  f.respond = () => Response.json({ files: [file(body.replace('demo', 'other'))] })
  await assert.rejects(f.act(check), /source/)
})
const update = { ...check, action: 'update' }
const newer = { hash: 'v2', files: [file(body + 'two'), file('docs', 'guide.md')] }

test('a confirmed update publishes the reviewed snapshot and advances both baselines', async t => {
  const f = await scenario(t)
  await assert.rejects(f.act(update))
  f.snapshot = newer
  const plan = await f.act(update)
  assert.equal(plan.kind, 'update')
  assert.equal(plan.source, 'owner/repo')
  assert.equal(await readFile(f.path, 'utf8'), body + 'one')
  f.verify = async target => {
    assert.equal(target.kind, 'update')
    assert.equal(await readFile(f.path, 'utf8'), body + 'two')
  }
  await f.act({ token: plan.token })
  assert.equal(await readFile(join(f.root, 'demo', 'guide.md'), 'utf8'), 'docs')
  assert.deepEqual(await f.act(check), { status: 'current', local: 'clean' })
})
test('modified files need a second explicit confirmation and either cancellation preserves them', async t => {
  const f = await scenario(t)
  f.snapshot = newer
  await writeFile(f.path, body + 'local')
  const before = await readFile(f.index, 'utf8')
  const first = await f.act(update)
  await f.act({ token: first.token, cancel: true })
  const warn = await f.act({ token: (await f.act(update)).token })
  assert.equal(warn.warning, 'modified')
  await f.act({ token: warn.token, cancel: true })
  assert.equal(await readFile(f.index, 'utf8'), before)
  assert.equal(await readFile(f.path, 'utf8'), body + 'local')
  const next = await f.act({ token: (await f.act(update)).token })
  await f.act({ token: next.token, acceptChanges: true })
  assert.equal(await readFile(f.path, 'utf8'), body + 'two')
})

test('manual binding requires explicit reinstallation when no remote baseline exists', async t => {
  const f = await scenario(t, true)
  await f.act({ token: (await f.act(bind)).token })
  await assert.rejects(f.act(update))
  const plan = await f.act({ ...update, action: 'reinstall' })
  const warning = await f.act({ token: plan.token })
  assert.equal(warning.warning, 'unknown')
  assert.equal(await readFile(f.path, 'utf8'), body + 'manual')
  await f.act({ token: warning.token, acceptChanges: true })
  assert.equal((await f.act(check)).status, 'current')
})

test('stale confirmations, offline downloads, unavailable sources and failed verification retain v1', async t => {
  const f = await scenario(t)
  const before = await readFile(f.index, 'utf8')
  f.snapshot = newer
  const plan = await f.act(update)
  await writeFile(f.path, body + 'edit')
  await assert.rejects(f.act({ token: plan.token }), /stale/)
  assert.equal(await readFile(f.path, 'utf8'), body + 'edit')
  await writeFile(f.path, body + 'one')
  f.respond = () => { throw Error('interrupted') }
  await assert.rejects(f.act(update), /network/)
  f.respond = () => new Response('', { status: 410 })
  await assert.rejects(f.act(update), /source/)
  f.respond = null
  f.verify = () => { throw Error('discovery') }
  await assert.rejects(f.act({ token: (await f.act(update)).token }), /discovery/)
  assert.equal(await readFile(f.index, 'utf8'), before)
  assert.equal(await readFile(f.path, 'utf8'), body + 'one')
  assert.deepEqual(await readdir(join(f.root, 'demo')), ['SKILL.md'])
})

test('rejects escaping, absolute and linked paths without modifying outside files', async t => {
  const f = await scenario(t)
  const outside = join(f.home, 'outside')
  await mkdir(outside)
  const canary = join(outside, 'keep')
  await writeFile(canary, 'untouched')
  for (const path of ['../outside/keep', canary, 'C:/other', '..\\other', '/absolute', 'x:stream']) {
    f.snapshot = { hash: 'v2', files: [file(body + 'two'), file('bad', path)] }
    await assert.rejects(f.act(update))
  }
  f.snapshot = newer
  await symlink(outside, join(f.root, 'demo', 'link'), 'junction')
  await assert.rejects(f.act(update), /unsafe/)
  assert.equal(await readFile(canary, 'utf8'), 'untouched')
  assert.equal(await readFile(f.path, 'utf8'), body + 'one')
})

test('flat manual skills remain files and never spill sidecars into adjacent paths', async t => {
  const f = await scenario(t, true)
  await writeFile(join(f.root, 'custom.md'), body + 'flat')
  const flat = { ...bind, key: 'custom.md' }
  await f.act({ token: (await f.act(flat)).token })
  const reinstall = { ...flat, action: 'reinstall' }
  f.snapshot = newer
  await assert.rejects(f.act(reinstall), /flat/)
  f.snapshot = { hash: 'v2', files: [file(body + 'two')] }
  const warn = await f.act({ token: (await f.act(reinstall)).token })
  await f.act({ token: warn.token, acceptChanges: true })
  assert.equal(await readFile(join(f.root, 'custom.md'), 'utf8'), body + 'two')
  assert.equal(await readFile(f.path, 'utf8'), body + 'manual')
})
test('staging failure keeps the old release and leaves no temporary files', async t => {
  const f = await scenario(t)
  const before = await readFile(f.index, 'utf8')
  f.snapshot = { hash: 'v2', files: [file(body + 'two'), file('collision', 'docs'), file('help', 'docs/help.md')] }
  const plan = await f.act(update)
  await assert.rejects(f.act({ token: plan.token }))
  assert.equal(await readFile(f.path, 'utf8'), body + 'one')
  assert.equal(await readFile(f.index, 'utf8'), before)
  assert.deepEqual((await readdir(f.root)).sort(), ['.dsh-skills-manager.json', 'demo'])
})

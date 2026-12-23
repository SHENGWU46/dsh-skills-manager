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

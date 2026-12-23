import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, writeFile, rm, symlink, readdir } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createActions } from '../actions.js'

const manifest = '---\nname: sample\ndescription: test skill\n---\nHello'
const files = [{ path: 'SKILL.md', contents: manifest }, { path: 'docs/help.md', contents: 'Help' }]
const install = { action: 'install', id: 'team/repo/sample' }
async function fixture(t) {
  const home = await mkdtemp(join(tmpdir(), 'dsh-actions-'))
  t.after(() => rm(home, { recursive: true, force: true }))
  const root = join(home, 'skills')
  const state = { files, home, root, target: join(root, 'sample'), index: join(root, '.dsh-skills-manager.json') }
  state.act = createActions({
    home, cwd: home,
    async request(url, options) {
      assert.equal(String(url), 'https://www.skills.sh/api/download/team/repo/sample')
      assert.equal(options.redirect, 'error')
      return Response.json({ files: state.files, hash: 'version-one' })
    },
  })
  return state
}

test('preview is read-only, then install files and record both baselines', async t => {
  const f = await fixture(t)
  const plan = await f.act(install)
  assert.equal(plan.kind, 'install')
  assert.deepEqual(await readdir(f.home), [])
  await f.act({ token: plan.token })
  assert.equal(await readFile(join(f.target, 'docs/help.md'), 'utf8'), 'Help')
  const record = JSON.parse(await readFile(f.index, 'utf8')).entries['sample/SKILL.md']
  assert.equal(record.source, 'team/repo')
  assert.equal(record.remoteHash, 'version-one')
  assert.match(record.localHash, /^[a-f0-9]{64}$/)
  await assert.rejects(f.act({ token: plan.token }))
})
test('duplicate confirmation can be cancelled, expires on edits and protects local changes', async t => {
  const f = await fixture(t)
  await f.act({ token: (await f.act(install)).token })
  const duplicate = await f.act(install)
  assert.equal(duplicate.kind, 'overwrite')
  assert.equal(duplicate.previous, 'team/repo')
  await f.act({ token: duplicate.token, cancel: true })
  const pending = await f.act(install)
  await writeFile(join(f.target, 'note'), 'custom')
  await assert.rejects(f.act({ token: pending.token }), /stale/)
  const changed = await f.act(install)
  assert.ok(changed.modified)
  await assert.rejects(f.act({ token: changed.token }), /modified/)
  assert.equal(await readFile(join(f.target, 'note'), 'utf8'), 'custom')
  await f.act({ token: (await f.act(install)).token, acceptChanges: true })
  assert.deepEqual((await readdir(f.target)).sort(), ['SKILL.md', 'docs'])
})

test('malformed, absent and escaping downloads never reach disk', async t => {
  const f = await fixture(t)
  const outside = join(f.home, 'control')
  await writeFile(outside, 'keep')
  for (const path of ['../control', outside, 'C:/outside', 'a\\..\\outside', 'CON', 'SKILL.md']) {
    f.files = [...files, { path, contents: 'bad' }]
    await assert.rejects(f.act(install))
  }
  f.files = null
  await assert.rejects(f.act(install))
  assert.deepEqual(await readdir(f.home), ['control'])
  assert.equal(await readFile(outside, 'utf8'), 'keep')
})

test('failed DSH verification restores the skill and old ledger', async t => {
  const f = await fixture(t)
  await f.act({ token: (await f.act(install)).token })
  const before = await readFile(f.index, 'utf8')
  const fail = createActions({ home: f.home, request: async () => Response.json({ files }),
    verify: async () => { throw Error('discovery') } })
  await assert.rejects(fail({ token: (await fail(install)).token }), /discovery/)
  assert.equal(await readFile(f.index, 'utf8'), before)
  assert.equal(await readFile(join(f.target, 'SKILL.md'), 'utf8'), manifest)
})

test('a flat same-name skill cannot be silently shadowed', async t => {
  const f = await fixture(t)
  await mkdir(f.root)
  await writeFile(join(f.root, 'custom.md'), manifest)
  const plan = await f.act(install)
  assert.deepEqual(plan.conflicts, ['custom.md'])
  await f.act({ token: plan.token, cancel: true })
  assert.deepEqual(await readdir(f.root), ['custom.md'])
})

test('refuses a linked installation target', async t => {
  const f = await fixture(t)
  await mkdir(f.root)
  const outside = join(f.home, 'control')
  await mkdir(outside)
  await writeFile(join(outside, 'SKILL.md'), manifest)
  await symlink(outside, f.target, 'junction')
  await assert.rejects(f.act(install), /unsafe/)
  assert.equal(await readFile(join(outside, 'SKILL.md'), 'utf8'), manifest)
})

const remove = { action: 'remove', scope: 'user', key: 'sample/SKILL.md' }

test('cancel preserves installed contents, confirmation removes only the selected item', async t => {
  const f = await fixture(t)
  await f.act({ token: (await f.act(install)).token })
  await writeFile(join(f.root, 'other.md'), manifest)
  const first = await f.act(remove)
  assert.equal(first.source, 'team/repo')
  await f.act({ token: first.token, cancel: true })
  assert.equal(await readFile(join(f.target, 'SKILL.md'), 'utf8'), manifest)
  await f.act({ token: (await f.act(remove)).token })
  await assert.rejects(readFile(join(f.target, 'SKILL.md')), { code: 'ENOENT' })
  assert.deepEqual(JSON.parse(await readFile(f.index, 'utf8')).entries, {})
  assert.equal(await readFile(join(f.root, 'other.md'), 'utf8'), manifest)
})

test('manual project skill with no record can be removed without deleting its namesake', async t => {
  const f = await fixture(t)
  await mkdir(f.root)
  const project = join(f.home, '.dsh', 'skills')
  await mkdir(project, { recursive: true })
  for (const root of [f.root, project]) await writeFile(join(root, 'other.md'), manifest)
  const preview = await f.act({ action: 'remove', scope: 'project', key: 'other.md' })
  assert.equal(preview.source, null)
  await f.act({ token: preview.token })
  assert.deepEqual(await readdir(project), [])
  assert.equal(await readFile(join(f.root, 'other.md'), 'utf8'), manifest)
})

test('invalid targets, links, and files edited after confirmation are protected', async t => {
  const f = await fixture(t)
  const outside = join(f.home, 'outside')
  await mkdir(outside)
  await mkdir(f.root)
  await writeFile(join(outside, 'SKILL.md'), manifest)
  await symlink(outside, f.target, 'junction')
  for (const key of ['../outside/SKILL.md', join(outside, 'SKILL.md'), 'sample/SKILL.md',
    '..\\outside\\SKILL.md', '.dsh-skills-manager.json']) {
    await assert.rejects(f.act({ ...remove, key }))
  }
  await writeFile(join(f.root, 'old.md'), manifest)
  const preview = await f.act({ ...remove, key: 'old.md' })
  await writeFile(join(f.root, 'old.md'), manifest + 'edit')
  await assert.rejects(f.act({ token: preview.token }), /stale/)
  assert.equal(await readFile(join(f.root, 'old.md'), 'utf8'), manifest + 'edit')
  assert.equal(await readFile(join(outside, 'SKILL.md'), 'utf8'), manifest)
})

test('a failed removal check restores the original file and record', async t => {
  const f = await fixture(t)
  await f.act({ token: (await f.act(install)).token })
  const before = await readFile(f.index, 'utf8')
  const fail = createActions({ home: f.home, cwd: f.home, verify: async () => { throw Error('discovery') } })
  await assert.rejects(fail({ token: (await fail(remove)).token }), /discovery/)
  assert.equal(await readFile(join(f.target, 'SKILL.md'), 'utf8'), manifest)
  assert.equal(await readFile(f.index, 'utf8'), before)
})

import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, writeFile, rm, symlink } from 'node:fs/promises'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { listLocal } from '../local.js'

async function sample(t) {
  const base = await mkdtemp(join(tmpdir(), 'manager-test-'))
  t.after(() => rm(base, { recursive: true, force: true }))
  return { home: join(base, 'home'), cwd: join(base, 'project') }
}
const skill = '---\nname: example\ndescription: A local example\n---\nBody'

test('rescans missing, populated and emptied roots, preserving duplicate names', async t => {
  const options = await sample(t)
  const root = join(options.home, 'skills')
  const project = join(options.cwd, '.dsh', 'skills')
  assert.deepEqual(await listLocal(options), [])
  await mkdir(join(root, 'one'), { recursive: true })
  await mkdir(project, { recursive: true })
  await writeFile(join(root, 'one', 'SKILL.md'), skill)
  await writeFile(join(project, 'two.md'), skill)
  await writeFile(join(root, '.dsh-skills-manager.json'), JSON.stringify({
    version: 1, entries: { 'one/SKILL.md': { source: 'team/repo', skillId: 'example' } }
  }))
  const rows = await listLocal(options)
  assert.equal(rows.length, 2)
  assert.ok(rows.every(row => row.name === 'example'))
  const managed = rows.find(row => row.scope === 'user')
  assert.equal(managed.source, 'team/repo')
  assert.equal(managed.path, 'one/SKILL.md')
  assert.equal(rows.find(row => row.scope === 'project').source, null)
  await rm(join(project, 'two.md'))
  assert.equal((await listLocal(options)).length, 1)
})
test('ignores outside links, reserved skills and malformed sources', async t => {
  const options = await sample(t)
  const root = join(options.home, 'skills')
  await mkdir(join(root, '.system'), { recursive: true })
  await mkdir(options.cwd)
  await writeFile(join(options.cwd, 'SKILL.md'), skill)
  await symlink(options.cwd, join(root, 'outside'), 'junction')
  await writeFile(join(root, '.system', 'SKILL.md'), skill)
  await writeFile(join(root, 'example.md'), skill)
  await writeFile(join(root, '.dsh-skills-manager.json'), JSON.stringify({
    version: 1, entries: { 'example.md': { source: 'https://elsewhere.invalid', skillId: 'example' } }
  }))
  assert.deepEqual(await listLocal(options), [
    { scope: 'user', path: 'example.md', source: null, name: 'example' },
  ])
})

test('a malformed manual file or unreadable record format does not hide other skills', async t => {
  const options = await sample(t)
  const root = join(options.home, 'skills')
  await mkdir(root, { recursive: true })
  await writeFile(join(root, 'bad.md'), '---\nname: [\n---\n')
  await writeFile(join(root, 'valid.md'), skill)
  await writeFile(join(root, '.dsh-skills-manager.json'), '{')
  assert.equal((await listLocal(options))[0].source, null)
})

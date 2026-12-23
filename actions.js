import { projectHome } from './local.js'
import { createHash, randomUUID } from 'node:crypto'
import { lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises'
import { join, dirname, resolve } from 'node:path'
import { setTimeout as pause } from 'node:timers/promises'
import { homedir } from 'node:os'
import { parse } from 'yaml'
import { listLocal } from './local.js'

const indexName = '.dsh-skills-manager.json'
const requireSafe = ok => { if (!ok) throw Error('unsafe') }
const validId = value => typeof value === 'string' && /^[\w~-][\w.~\-]*$/.test(value)
// Windows indexing can briefly hold a newly written directory open.
async function move(from, to) {
  for (let attempt = 0; ; attempt++) {
    try { return await rename(from, to) } catch (error) {
      if (attempt >= 4 || !['EPERM', 'EBUSY', 'EACCES'].includes(error.code)) throw error
      await pause(50 * (attempt + 1))
    }
  }
}
async function stat(path) {
  try { return await lstat(path) } catch (error) {
    if (error.code !== 'ENOENT') throw error
  }
}

// Reject aliases and device names even when tests run on a POSIX host.
function segment(value) {
  requireSafe(value && !value.startsWith('.manager-') && !/[<>:"\\|?*\x00-\x1f/]|[. ]$/.test(value) &&
    !/^(con|prn|aux|nul|com[0-9]|lpt[0-9])(\.|$)/i.test(value) &&
    !/^(\.git|\.system)$/i.test(value))
}
async function checkRoot(home) {
  const root = join(home, 'skills')
  requireSafe((await stat(home))?.isDirectory())
  const folder = await stat(root)
  requireSafe(!folder || folder.isDirectory())
  const index = await stat(join(root, indexName))
  requireSafe(!index || (index.isFile() && index.size <= 1048576))
  return root
}

async function ledger(root) {
  const text = await readFile(join(root, indexName), 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error
  })
  const data = text === undefined ? { version: 1, entries: {} } : JSON.parse(text)
  requireSafe(data?.version === 1 && data.entries && typeof data.entries === 'object' && !Array.isArray(data.entries))
  return data
}

async function download(id, request) {
  requireSafe(typeof id === 'string' && id.length <= 300 && id.includes('/') && id.split('/').every(validId))
  let payload
  try {
    const response = await request('https://www.skills.sh/api/download/' + id,
      { redirect: 'error', signal: AbortSignal.timeout(15000) })
    if (!response.ok) throw Error(response.status >= 500 || response.status === 429 ? 'network' : 'source')
    payload = await response.json()
  } catch (error) {
    if (error.message === 'source' || error instanceof SyntaxError) throw Error('source')
    throw Error('network')
  }
  const { files, hash } = payload ?? {}
  if (!Array.isArray(files) || !files.length) throw Error('source')
  requireSafe(files.length <= 512)
  const names = new Set()
  let bytes = 0
  for (const file of files) {
    requireSafe(typeof file?.path === 'string' && typeof file.contents === 'string')
    file.path.split('/').forEach(segment)
    const key = file.path.toLowerCase()
    bytes += Buffer.byteLength(file.contents)
    requireSafe(!names.has(key) && bytes <= 8388608)
    names.add(key)
  }
  const manifest = files.find(file => file.path === 'SKILL.md')?.contents
  const header = manifest?.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
  if (!header || Buffer.byteLength(manifest) > 1048576) throw Error('source')
  const meta = parse(header[1], { maxAliasCount: 0 })
  if (typeof meta?.name !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.name) ||
      typeof meta.description !== 'string' || !meta.description.trim()) throw Error('source')
  segment(meta.name)
  return { name: meta.name, files, remoteHash: typeof hash === 'string' && hash.trim() ? hash : null,
    source: id.slice(0, id.lastIndexOf('/')), skillId: id.split('/').at(-1) }
}

async function fingerprint(path) {
  const digest = createHash('sha256')
  async function walk(file, key) {
    const entry = await lstat(file)
    requireSafe(!entry.isSymbolicLink())
    digest.update(JSON.stringify(key))
    if (entry.isDirectory()) {
      digest.update('D')
      for (const part of (await readdir(file)).sort()) await walk(join(file, part), key + '/' + part)
    } else {
      requireSafe(entry.isFile())
      digest.update('F').update(createHash('sha256').update(await readFile(file)).digest())
    }
  }
  await walk(path, '')
  return digest.digest('hex')
}

async function describe(home, bundle) {
  const root = await checkRoot(home)
  const target = join(root, bundle.name)
  const key = bundle.name + '/SKILL.md'
  const existing = await stat(target)
  const data = await ledger(root)
  const previous = data.entries[key]
  const localHash = existing ? await fingerprint(target) : null
  const rows = (await listLocal({ home, cwd: home })).filter(row => row.scope === 'user')
  const conflicts = rows.filter(row => row.path !== key && row.name === bundle.name).map(row => row.path)
  if (existing) {
    const row = rows.find(item => item.scope === 'user' && item.path === key)
    requireSafe(existing.isDirectory() && row?.name === bundle.name)
  }
  return { root, target, key, data, conflicts, localHash, name: bundle.name, scope: 'user',
    kind: existing ? 'overwrite' : 'install', source: bundle.source,
    previous: typeof previous?.source === 'string' ? previous.source : null, modified: !!existing && previous?.localHash !== localHash }
}

// Only exact keys rediscovered by the host are eligible. Never resolve caller-supplied paths.
async function describeTarget(home, cwd, input) {
  const row = (await listLocal({ home, cwd })).find(item =>
    item.scope === input.scope && item.path === input.key)
  requireSafe(row)
  const root = await checkRoot(row.scope === 'user' ? home : await projectHome(resolve(cwd)))
  const leaf = row.path.split('/')[0]
  segment(leaf)
  const target = join(root, leaf)
  const localHash = await fingerprint(target)
  const data = await ledger(root)
  return { kind: 'remove', root, target, key: row.path, name: row.name, localHash, data,
    scope: row.scope, source: row.source, conflicts: [], modified: false }
}

function sourceId(value) {
  if (typeof value !== 'string') throw Error('source')
  const match = value.trim().match(/^https:\/\/(?:www\.)?skills\.sh\/([^?#]+?)\/?$/i)
  if (!match || !match[1].includes('/') || !match[1].split('/').every(validId)) throw Error('source')
  return match[1]
}

async function bindSource(plan, { source, skillId }) {
  // Confirming provenance proves neither the local version nor its edit history.
  plan.data.entries[plan.key] = { source, skillId, localHash: null, remoteHash: null }
  const text = JSON.stringify(plan.data)
  requireSafe(Buffer.byteLength(text) <= 1048576)
  const temp = join(plan.root, '.manager-' + randomUUID())
  await writeFile(temp, text, { flag: 'wx' })
  try { await move(temp, join(plan.root, indexName)) }
  finally { await rm(temp, { force: true }) }
}

async function inspectUpdate(target, request) {
  const record = target.data.entries[target.key]
  const local = !record?.localHash ? 'unknown' :
    target.localHash === record.localHash ? 'clean' : 'modified'
  if (!target.source) return { status: 'unbound', local }
  const bundle = await download(target.source + '/' + record.skillId, request)
  if (bundle.name !== target.name) throw Error('source')
  const known = typeof record.remoteHash === 'string' && record.remoteHash.trim() && bundle.remoteHash
  const status = !known ? 'unknown' : record.remoteHash === bundle.remoteHash ? 'current' : 'available'
  return { status, local, bundle }
}

// Stage inside the skill root. Neither staging nor the backup has a top-level SKILL.md.
async function commit(plan, bundle, verify) {
  const { root, target, key, data } = plan
  await mkdir(root, { recursive: true })
  requireSafe((await lstat(root)).isDirectory())
  const work = await mkdtemp(join(root, '.manager-'))
  const staged = join(work, 'new')
  const old = join(work, 'previous')
  let moved = false, published = false, cleanup = true
  try {
    const updateRecord = !!bundle || Object.hasOwn(data.entries, key)
    if (bundle) {
      for (const file of bundle.files) {
        const path = key.includes('/') ? join(staged, file.path) : staged
        await mkdir(dirname(path), { recursive: true })
        await writeFile(path, file.contents, { flag: 'wx' })
      }
      const { source, skillId, remoteHash } = bundle
      data.entries[key] = { source, skillId, remoteHash, localHash: await fingerprint(staged) }
    } else {
      delete data.entries[key]
    }
    if (updateRecord) {
      const serialized = JSON.stringify(data)
      requireSafe(Buffer.byteLength(serialized) <= 1048576)
      await writeFile(join(work, 'index'), serialized, { flag: 'wx' })
    }
    if (plan.localHash) {
      requireSafe(await fingerprint(target) === plan.localHash)
      await move(target, old)
      moved = true
    } else requireSafe(!(await stat(target)))
    if (bundle) {
      await move(staged, target)
      published = true
    }
    await verify(plan, bundle)
    if (bundle) requireSafe(await fingerprint(target) === data.entries[key].localHash)
    if (updateRecord) await move(join(work, 'index'), join(root, indexName))
  } catch (error) {
    cleanup = false
    if (published) await move(target, staged)
    if (moved) await move(old, target)
    cleanup = true
    throw error
  } finally {
    if (cleanup) await rm(work, { recursive: true, force: true, maxRetries: 3 })
  }
}

export function createActions({ home = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh'),
  cwd = process.cwd(), request = fetch, verify = async () => {} } = {}) {
  const pending = new Map()
  let busy = false
  return async input => {
    if (busy) throw Error('busy')
    busy = true
    try {
      for (const [id, item] of pending) if (item.until < Date.now()) pending.delete(id)
      if (input.action === 'check') {
        const target = await describeTarget(resolve(home), cwd, input)
        const { status, local, bundle } = await inspectUpdate(target, request)
        return status === 'unknown' && bundle?.remoteHash ? { status, local, canReinstall: true } : { status, local }
      }
      if (!input.token) {
        const action = input.action
        requireSafe(['install', 'remove', 'bind', 'update', 'reinstall'].includes(action))
        const upgrading = action === 'update' || action === 'reinstall'
        let plan, bundle, warning
        if (action === 'install') {
          bundle = await download(input.id, request)
          plan = await describe(resolve(home), bundle)
        } else {
          plan = await describeTarget(resolve(home), cwd, input)
          if (upgrading) {
            const inspection = await inspectUpdate(plan, request)
            const expected = action === 'update' ? 'available' : 'unknown'
            if (inspection.status !== expected) throw Error('stale')
            bundle = inspection.bundle
            if (!bundle.remoteHash) throw Error('source')
            if (!plan.key.includes('/') && bundle.files.length !== 1) throw Error('flat')
            if (inspection.local !== 'clean') warning = inspection.local
          }
          if (action === 'bind') {
            requireSafe(!plan.source)
            bundle = await download(sourceId(input.url), request)
            if (bundle.name !== plan.name) throw Error('source')
          }
        }
        const token = randomUUID()
        if (pending.size >= 4) pending.delete(pending.keys().next().value)
        pending.set(token, { action, plan, bundle, warning, until: Date.now() + 120000 })
        const { name, kind, scope, key, source, previous, modified } = plan
        if (upgrading) return { token, kind: action, source, skillId: bundle.skillId, key, scope, name }
        if (action === 'bind') return { token, kind: action, source: bundle.source, skillId: bundle.skillId, key, scope, name }
        return { token, conflicts: plan.conflicts, name, kind, scope, key, source, previous, modified }
      }
      const item = pending.get(input.token)
      pending.delete(input.token)
      if (!item) throw Error('stale')
      if (input.cancel) return { cancelled: true }
      const { plan, bundle, action } = item
      if (plan.modified && input.acceptChanges !== true) throw Error('modified')
      const fresh = action === 'install' ? await describe(resolve(home), bundle)
        : await describeTarget(resolve(home), cwd, plan)
      if (JSON.stringify(fresh) !== JSON.stringify(plan)) throw Error('stale')
      if (item.warning && !item.warned) {
        const token = randomUUID()
        pending.set(token, { ...item, warned: true })
        return { token, warning: item.warning }
      }
      if (item.warned && input.acceptChanges !== true) throw Error('modified')
      if (action === 'bind') await bindSource(plan, bundle)
      else await commit(['update', 'reinstall'].includes(action) ? { ...plan, kind: action } : plan, bundle, verify)
      return { done: true }
    } finally { busy = false }
  }
}

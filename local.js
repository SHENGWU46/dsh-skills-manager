import { homedir } from 'node:os'
import { lstat, readFile, readdir } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { parse } from 'yaml'

async function info(path) {
  try { return await lstat(path) } catch (error) {
    if (error.code === 'ENOENT' || error.code === 'ENOTDIR') return null
    throw error
  }
}

export async function projectHome(cwd) {
  for (let dir = cwd; ; dir = dirname(dir)) {
    if (await info(join(dir, '.git'))) return join(dir, '.dsh')
    if (dir === dirname(dir)) return join(cwd, '.dsh')
  }
}

async function records(root) {
  const path = join(root, '.dsh-skills-manager.json')
  const stat = await info(path)
  if (!stat?.isFile() || stat.size > 1024 * 1024) return {}
  try {
    const data = JSON.parse(await readFile(path, 'utf8'))
    return data?.version === 1 ? data.entries ?? {} : {}
  } catch { return {} }
}

async function scan(home, scope) {
  const root = join(home, 'skills')
  if (!(await info(home))?.isDirectory() || !(await info(root))?.isDirectory()) return []
  const entries = await records(root)
  const rows = []
  for (const item of await readdir(root, { withFileTypes: true })) {
    if (item.name === '.system' || item.isSymbolicLink()) continue
    const path = item.isDirectory() ? item.name + '/SKILL.md' : item.name
    if (!path.endsWith('.md')) continue
    const file = join(root, path)
    const stat = await info(file)
    if (!stat?.isFile() || stat.size > 1024 * 1024) continue
    const text = await readFile(file, 'utf8')
    const header = text.match(/^\uFEFF?---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)
    if (!header) continue
    let meta
    try { meta = parse(header[1], { maxAliasCount: 0 }) } catch { continue }
    if (typeof meta?.name !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(meta.name.trim()) ||
        typeof meta.description !== 'string' || !meta.description.trim()) continue
    const record = entries[path]
    const validPart = value => typeof value === 'string' && /^[a-z0-9_~-][a-z0-9_.~-]*$/i.test(value)
    const source = typeof record?.source === 'string' &&
      record.source.split('/').every(validPart) && validPart(record.skillId)
      ? record.source : null
    rows.push({ name: meta.name.trim(), path, scope, source })
  }
  return rows
}

// Never accept roots from a browser request. The project is the local DSH launch context.
export async function listLocal({ home = process.env.DSH_HOME?.trim() || join(homedir(), '.dsh'),
  cwd = process.cwd() } = {}) {
  const project = await projectHome(resolve(cwd))
  const rows = await scan(resolve(home), 'user')
  if (resolve(home) !== project) rows.push(...await scan(project, 'project'))
  return rows.sort((a, b) => a.name.localeCompare(b.name) || a.path.localeCompare(b.path))
}

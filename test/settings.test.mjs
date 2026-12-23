import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { runInNewContext } from 'node:vm'
import pkg from '../package.json' with { type: 'json' }

test('DSH can load the published host and WebUI entries', async () => {
  const host = await import(pkg.name)
  assert.equal(typeof host.apply, 'function')
  const source = await readFile(new URL(import.meta.resolve(pkg.name + '/client')), 'utf8')
  const modules = []
  runInNewContext(source, { window: { __ModuleLoader__: { load: m => modules.push(m) } } })
  assert.deepEqual(modules.map(m => m.id), [pkg.name])
  assert.equal(typeof modules[0].factory, 'function')
})

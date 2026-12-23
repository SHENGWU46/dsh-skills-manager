import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('README installs the public default branch in the web profile', async () => {
  const readme = await readFile(new URL('../README.md', import.meta.url), 'utf8')
  const command = readme.split(/\r?\n/).find(line => line.startsWith('dsh plugin '))
  assert.equal(command, 'dsh plugin --profile web add github:SHENGWU46/dsh-skills-manager')
})

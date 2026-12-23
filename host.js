import { createActions } from './actions.js'
import { resolve } from 'node:path'
import { setTimeout as pause } from 'node:timers/promises'
import { search, createBrowser } from './market.js'
import { listLocal } from './local.js'

export const inject = ['webServer', 'skills', 'agentPresets']

export function apply(ctx) {
  const act = createActions({
    async verify(plan, bundle) {
      const path = resolve(plan.root, plan.key)
      // Web profiles mount filesystem discovery on the default preset, not the global layer.
      const lease = await ctx.agentPresets.acquireScope()
      try {
        for (let i = 0; i < 25; i++) {
          const rows = await ctx.skills.list({ scope: lease.key,
            cwd: plan.scope === 'project' ? process.cwd() : undefined })
          const found = rows.some(row => row.name === plan.name && row.path && resolve(row.path) === path)
          if (plan.kind === 'remove' && !found) return
          if (found && bundle) {
            const current = await ctx.skills.get(plan.name, { scope: lease.key,
              cwd: plan.scope === 'project' ? process.cwd() : undefined })
            const manifest = bundle.files.find(file => file.path === 'SKILL.md')
            const expected = manifest.contents.replace(/^---\r?\n[\s\S]*?\r?\n---(?:\r?\n|$)/, '').trim()
            if (current?.path && resolve(current.path) === path && current.content === expected) return
          }
          await pause(200)
        }
        throw Error('discovery')
      } finally {
        await lease[Symbol.asyncDispose]()
      }
    },
  })
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact', path: '/skills-manager/action', auth: 'required',
    async handler(req, res, peer) {
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      if (peer?.principal.kind !== 'owner' || req.headers['x-skill-manager'] !== '1' ||
          req.headers['sec-fetch-site'] !== 'same-origin') return res.writeHead(403).end()
      if (req.method !== 'POST') return res.writeHead(405).end()
      try {
        let body = ''
        req.setEncoding('utf8')
        for await (const chunk of req) {
          body += chunk
          if (body.length > 4096) return res.writeHead(413).end()
        }
        res.end(JSON.stringify(await act(JSON.parse(body))))
      } catch (error) {
        const code = ['stale', 'unsafe', 'discovery', 'busy', 'modified', 'source', 'network', 'flat'].includes(error.message)
          ? error.message : 'failed'
        res.writeHead(400).end(JSON.stringify({ code }))
      }
    },
  }), 'skills-manager: confirmed changes')

  function register(name, read) {
    ctx.effect(() => ctx.webServer.register({
      kind: 'exact',
      path: '/skills-manager/' + name,
      auth: 'required',
      async handler(req, res, peer) {
        res.setHeader('Cache-Control', 'no-store')
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        if (peer?.principal.kind !== 'owner') return res.writeHead(403).end()
        if (req.method !== 'GET') return res.writeHead(405).end()
        try {
          const data = await read(new URL(req.url, 'http://localhost').searchParams)
          if (!data) return res.writeHead(400).end()
          res.end(JSON.stringify(data))
        } catch {
          res.writeHead(name === 'search' ? 502 : 500).end()
        }
      },
    }), 'skills-manager: ' + name)
  }
  const browse = createBrowser()
  register('browse', params => {
    const page = params.get('page') ?? '0'
    return /^\d{1,4}$/.test(page) ? browse(Number(page)) : null
  })
  register('search', params => {
    const query = params.get('q')?.trim()
    return query && query.length <= 128 ? search(query) : null
  })
  register('installed', () => listLocal())
}

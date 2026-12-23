import { listLocal } from './local.js'

export const inject = ['webServer']

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/skills-manager/installed',
    auth: 'required',
    async handler(req, res, peer) {
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      if (peer?.principal.kind !== 'owner') return res.writeHead(403).end()
      if (req.method !== 'GET') return res.writeHead(405).end()
      try {
        const rows = await listLocal()
        res.end(JSON.stringify(rows))
      } catch {
        res.writeHead(500).end()
      }
    },
  }), 'skills-manager: installed list')
}

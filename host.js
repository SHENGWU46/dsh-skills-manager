import { search } from './market.js'

export const inject = ['webServer']

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({
    kind: 'exact',
    path: '/skills-manager/search',
    auth: 'required',
    async handler(req, res, peer) {
      res.setHeader('Cache-Control', 'no-store')
      res.setHeader('Content-Type', 'application/json; charset=utf-8')
      if (peer?.principal.kind !== 'owner') return res.writeHead(403).end()
      if (req.method !== 'GET') return res.writeHead(405).end()
      try {
        const query = new URL(req.url, 'http://localhost').searchParams.get('q')?.trim()
        if (!query || query.length > 128) return res.writeHead(400).end()
        const rows = await search(query)
        res.end(JSON.stringify(rows))
      } catch {
        res.writeHead(502).end()
      }
    },
  }), 'skills-manager: market search')
}

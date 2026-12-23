import { search } from './market.js'
import { listLocal } from './local.js'

export const inject = ['webServer']

export function apply(ctx) {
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
  register('search', params => {
    const query = params.get('q')?.trim()
    return query && query.length <= 128 ? search(query) : null
  })
  register('installed', () => listLocal())
}

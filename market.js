const site = 'https://www.skills.sh'
const entities = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' }

async function summary(href, request, signal) {
  const response = await request(href, { signal, redirect: 'error' })
  if (!response.ok) throw Error('Missing detail')
  const html = await response.text()
  const tag = html.match(/<meta\b[^>]*\bname=["']description["'][^>]*>/i)?.[0]
  const content = tag?.match(/\bcontent=(["'])(.*?)\1/is)?.[2]
  if (!content?.trim()) throw Error('Missing summary')
  return content.trim().replace(/&(#x[\da-f]+|#\d+|[a-z]+);/gi, (raw, key) => {
    if (!key.startsWith('#')) return entities[key] ?? raw
    const code = key[1] === 'x' ? parseInt(key.slice(2), 16) : Number(key.slice(1))
    return code <= 0x10ffff ? String.fromCodePoint(code) : raw
  })
}

export async function search(query, request = fetch) {
  const url = new URL('/api/search', site)
  url.searchParams.set('q', query.trim())
  url.searchParams.set('limit', '6')
  const signal = AbortSignal.timeout(12000)
  const response = await request(url, { signal, redirect: 'error' })
  if (!response.ok) throw Error('Search unavailable')
  const { skills } = await response.json()
  if (!Array.isArray(skills)) throw Error('Invalid search response')
  return details(skills, request, signal)
}

function details(skills, request, signal) {
  return Promise.all(skills.slice(0, 6).map(async ({ name, id, source, skillId, installs }) => {
    if (typeof name !== 'string' || !name.trim() || typeof source !== 'string' ||
        typeof skillId !== 'string' || id !== source + '/' + skillId ||
        !id.split('/').every(segment => /^[a-z0-9_~-][a-z0-9_.~-]*$/i.test(segment)) ||
        !Number.isSafeInteger(installs) || installs < 0) throw Error('Invalid result')
    const href = site + '/' + id
    const description = await summary(href, request, signal).catch(() => null)
    return { name, source, installs, href, description }
  }))
}

// Skills.sh embeds the homepage ranking in its streamed Next.js page data.
// Decode JSON only, including records split across several script tags.
function ranking(html) {
  const chunks = []
  for (const [, encoded] of html.matchAll(/self\.__next_f\.push\((\[1,.*?\])\)<\/script>/gs)) {
    chunks.push(JSON.parse(encoded)[1])
  }
  const record = chunks.join('').split('\n').find(line => line.includes('"initialSkills":'))
  if (!record) throw Error('Ranking unavailable')
  const skills = JSON.parse(record.slice(record.indexOf(':') + 1))?.[3]?.initialSkills
  if (!Array.isArray(skills)) throw Error('Invalid ranking')
  return skills.map(row => ({ ...row, id: row.source + '/' + row.skillId }))
}

export function createBrowser(request = fetch) {
  let cached
  let expires = 0
  return async page => {
    if (!cached || Date.now() >= expires) {
      const response = await request(site + '/', { signal: AbortSignal.timeout(12000), redirect: 'error' })
      if (!response.ok) throw Error('Ranking unavailable')
      cached = ranking(await response.text())
      expires = Date.now() + 300000
    }
    const start = page * 6
    const rows = await details(cached.slice(start, start + 6), request, AbortSignal.timeout(8000))
    return { rows, more: start + 6 < cached.length }
  }
}

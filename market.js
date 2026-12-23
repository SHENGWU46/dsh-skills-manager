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

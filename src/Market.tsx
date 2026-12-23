import { SkillAction } from './SkillAction'
import { useEffect, useRef, useState } from 'react'

type Result = { href: string; name: string; source: string; description: string | null; installs: number }
const copy = {
  en: { prompt: 'Search Skills.sh', action: 'Search', busy: 'Searching…', count: 'Installs',
    empty: 'No matching skills. Try another keyword.', error: 'Could not reach Skills.sh.', retry: 'Retry',
    missing: 'Summary unavailable. Open the skill for details.' },
  zh: { prompt: '搜索 Skills.sh 技能', action: '搜索', busy: '正在搜索…', count: '安装量',
    empty: '未找到匹配技能，请换个关键词。', error: '无法完成 Skills.sh 搜索。', retry: '重试',
    missing: '简介暂不可用，点击技能名称查看详情。' },
}

export function Market({ language }: { language: 'en' | 'zh' }) {
  const t = copy[language]
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Result[]>([])
  const [state, setState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const current = useRef<AbortController | null>(null)
  useEffect(() => () => current.current?.abort(), [])
  async function submit() {
    const term = query.trim()
    if (!term) return
    current.current?.abort()
    const controller = new AbortController()
    current.current = controller
    setState('loading')
    try {
      const response = await fetch('/skills-manager/search?q=' + encodeURIComponent(term),
        { signal: controller.signal })
      if (!response.ok) throw Error()
      const data = await response.json()
      if (!controller.signal.aborted) {
        setResults(data)
        setState('done')
      }
    } catch {
      if (!controller.signal.aborted) setState('error')
    }
  }
  return <>
    <form role="search" onSubmit={e => { e.preventDefault(); void submit() }}
      style={{ display: 'flex', gap: 10 }}>
      <input type="search" maxLength={128} aria-label={t.prompt} placeholder={t.prompt}
        value={query} onChange={e => setQuery(e.target.value)}
        style={{ flex: 1, minWidth: 0, borderRadius: 9, padding: '7px 12px', color: 'inherit',
          background: 'transparent', border: '1px solid var(--dsw-alias-settings-card-stroke)' }} />
      <button type="submit" disabled={!query.trim() || state === 'loading'}
        style={{ padding: '7px 14px', borderRadius: 9, border: 0, color: 'white', background: '#315bcc',
          opacity: !query.trim() || state === 'loading' ? 0.55 : 1, cursor: 'pointer' }}>
        {state === 'error' ? t.retry : t.action}
      </button>
    </form>
    <div role="status" style={{ marginTop: state === 'idle' ? 0 : 12 }}>
      {state === 'loading' && t.busy}
      {state === 'error' && t.error}
      {state === 'done' && !results.length && t.empty}
    </div>
    {state === 'done' && results.map(row =>
      <article key={row.href} style={{ padding: '14px 0', overflowWrap: 'anywhere',
        borderTop: '1px solid var(--dsw-alias-settings-card-stroke)' }}>
        <a href={row.href} target="_blank" rel="noopener noreferrer"
          style={{ color: 'var(--dsw-alias-link)', fontWeight: 600 }}>{row.name} ↗</a>
        <p style={{ margin: '4px 0' }}>{row.description || t.missing}</p>
        <small>{row.source} · {t.count} {row.installs.toLocaleString(language)}</small>
        <SkillAction language={language} id={new URL(row.href).pathname.slice(1)} />
      </article>)}
  </>
}

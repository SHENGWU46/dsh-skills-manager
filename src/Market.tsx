import { SkillAction } from './SkillAction'
import { useEffect, useRef, useState } from 'react'

type Result = { href: string; name: string; source: string; description: string | null; installs: number }
const copy = {
  en: { popular: 'Popular on Skills.sh', more: 'Load more', loading: 'Loading skills…',
    unavailable: 'Could not load popular skills.', none: 'No popular skills available.', prompt: 'Search Skills.sh', action: 'Search', busy: 'Searching…', count: 'Installs',
    empty: 'No matching skills. Try another keyword.', error: 'Could not reach Skills.sh.', retry: 'Retry',
    missing: 'Summary unavailable. Open the skill for details.' },
  zh: { popular: 'Skills.sh 热门技能', more: '加载更多', loading: '正在加载技能…',
    unavailable: '暂时无法加载热门技能。', none: '暂无热门技能。', prompt: '搜索 Skills.sh 技能', action: '搜索', busy: '正在搜索…', count: '安装量',
    empty: '未找到匹配技能，请换个关键词。', error: '无法完成 Skills.sh 搜索。', retry: '重试',
    missing: '简介暂不可用，点击技能名称查看详情。' },
}

export function Market({ language }: { language: 'en' | 'zh' }) {
  const t = copy[language]
  const [query, setQuery] = useState('')
  const [popular, setPopular] = useState<Result[]>([])
  const [matches, setMatches] = useState<Result[]>([])
  const [more, setMore] = useState(false)
  const [term, setTerm] = useState('')
  const [state, setState] = useState<'loading' | 'done' | 'error'>('loading')
  const current = useRef<AbortController | null>(null)
  const results = term ? matches : popular
  useEffect(() => {
    void load('')
    return () => current.current?.abort()
  }, [])

  async function load(text: string, page = 0) {
    current.current?.abort()
    const controller = new AbortController()
    current.current = controller
    setTerm(text)
    setState('loading')
    try {
      const path = text ? 'search?q=' + encodeURIComponent(text) : 'browse?page=' + page
      const response = await fetch('/skills-manager/' + path, { signal: controller.signal })
      if (!response.ok) throw Error()
      const data = await response.json()
      if (controller.signal.aborted) return
      if (text) setMatches(data)
      else {
        setPopular(previous => page ? [...previous, ...data.rows] : data.rows)
        setMore(data.more)
      }
      setState('done')
    } catch {
      if (!controller.signal.aborted) setState('error')
    }
  }

  function change(value: string) {
    setQuery(value)
    if (!value.trim() && term) {
      current.current?.abort()
      if (!popular.length) void load('')
      else {
        setTerm('')
        setState('done')
      }
    }
  }

  const disabled = !query.trim() || (state === 'loading' && term === query.trim())
  return <>
    <form role="search" onSubmit={e => { e.preventDefault(); if (!disabled) void load(query.trim()) }}
      style={{ display: 'flex', gap: 10 }}>
      <input type="search" maxLength={128} aria-label={t.prompt} placeholder={t.prompt}
        value={query} onChange={e => change(e.target.value)}
        style={{ flex: 1, minWidth: 0, borderRadius: 9, padding: '7px 12px', color: 'inherit',
          background: 'transparent', border: '1px solid var(--dsw-alias-settings-card-stroke)' }} />
      <button type="submit" disabled={disabled}
        style={{ padding: '7px 14px', borderRadius: 9, border: 0, color: 'white', background: '#315bcc',
          opacity: disabled ? 0.55 : 1, cursor: 'pointer' }}>
        {state === 'error' && term && term === query.trim() ? t.retry : t.action}
      </button>
    </form>
    {!term && <h3 style={{ fontSize: 15, margin: '16px 0 8px' }}>{t.popular}</h3>}
    <div role="status" style={{ marginTop: 8 }}>
      {term && state === 'loading' && t.busy}
      {term && state === 'error' && t.error}
      {state === 'done' && !results.length && (term ? t.empty : t.none)}
    </div>
    {(!term || state === 'done') && results.map(row =>
      <article key={row.href} style={{ padding: '14px 0', overflowWrap: 'anywhere',
        borderTop: '1px solid var(--dsw-alias-settings-card-stroke)' }}>
        <a href={row.href} target="_blank" rel="noopener noreferrer"
          style={{ color: 'var(--dsw-alias-link)', fontWeight: 600 }}>{row.name} ↗</a>
        <p style={{ margin: '4px 0' }}>{row.description || t.missing}</p>
        <small>{row.source} · {t.count} {row.installs.toLocaleString(language)}</small>
        <SkillAction language={language} id={new URL(row.href).pathname.slice(1)} />
      </article>)}
    {!term && <div role="status" style={{ textAlign: 'center', marginTop: 8 }}>
      {state === 'loading' && t.loading}
      {state === 'error' && <span>{t.unavailable} </span>}
      {state !== 'loading' && (state === 'error' || more) &&
        <button type="button" onClick={() => void load('', Math.ceil(popular.length / 6))}
          style={{ cursor: 'pointer', color: 'var(--dsw-alias-link)', padding: '6px 12px' }}>
          {state === 'error' ? t.retry : t.more}
        </button>}
    </div>}
  </>
}

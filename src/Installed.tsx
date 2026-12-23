import { Updates } from './Updates'
import { SkillAction } from './SkillAction'
import { useEffect, useState } from 'react'

type Row = { name: string; path: string; source: string | null; scope: 'user' | 'project' }
const copy = {
  en: { user: 'User', project: 'Launch project', unknown: 'Unknown source', refresh: 'Refresh',
    empty: 'No local skills found.', error: 'Unable to read local skills.', loading: 'Reading local skills…',
    scope: 'DSH skill directories' },
  zh: { user: '用户级', project: '启动项目', unknown: '来源未知', refresh: '刷新',
    empty: '未找到本机技能。', error: '无法读取本机技能。', loading: '正在读取本机技能…',
    scope: 'DSH 技能目录' },
}

export function Installed({ language }: { language: 'en' | 'zh' }) {
  const t = copy[language]
  const [revision, refresh] = useState(0)
  const [rows, setRows] = useState<Row[]>([])
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  useEffect(() => {
    const controller = new AbortController()
    async function scan() {
      setState('loading')
      try {
        const response = await fetch('/skills-manager/installed', { signal: controller.signal })
        if (!response.ok) throw Error()
        const data = await response.json()
        if (!controller.signal.aborted) {
          setRows(data)
          setState('ready')
        }
      } catch {
        if (!controller.signal.aborted) setState('error')
      }
    }
    void scan()
    return () => controller.abort()
  }, [revision])

  return <>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
      <small>{t.scope}</small>
      <button type="button" disabled={state === 'loading'} onClick={() => refresh(r => r + 1)}
        style={{ cursor: 'pointer', background: 'none', border: 0, color: 'var(--dsw-alias-link)' }}>
        {t.refresh}
      </button>
    </div>
    <div role="status" style={{ marginTop: 12 }}>
      {state === 'loading' && t.loading}
      {state === 'error' && t.error}
      {state === 'ready' && !rows.length && t.empty}
    </div>
    {state === 'ready' && rows.map(row =>
      <article key={row.scope + ':' + row.path} style={{ overflowWrap: 'anywhere', padding: '12px 0',
        borderTop: '1px solid var(--dsw-alias-settings-card-stroke)' }}>
        <strong>{row.name}</strong>
        <div>{row.source ?? t.unknown}</div>
        <small>{t[row.scope]} · <code>{row.path}</code></small>
        <Updates row={row} language={language} refresh={() => refresh(r => r + 1)} />
        <SkillAction language={language} target={row} onRemoved={() => refresh(r => r + 1)} />
      </article>)}
  </>
}

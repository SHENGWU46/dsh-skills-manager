import { useState } from 'react'

type Target = { scope: 'user' | 'project'; path: string; source: string | null }
type Result = {
  status?: 'current' | 'available' | 'unknown' | 'unbound'
  local?: 'unknown' | 'clean' | 'modified'
  token?: string
  source?: string
  skillId?: string
  done?: boolean
  canReinstall?: boolean
  kind?: 'bind' | 'update' | 'reinstall'
  warning?: 'modified' | 'unknown'
}
const copy = {
  en: {
    update: 'Update', reinstall: 'Reinstall to set baseline', confirm: 'Confirm update',
    confirmReinstall: 'Confirm reinstall', accept: 'Replace local files', done: 'Updated and verified in DSH.',
    folder: 'Replaces the entire folder, including added files.', file: 'Replaces this file.',
    flat: 'This version requires a folder. Install it from the market instead.',
    discovery: 'DSH verification failed. Update rolled back.', failedUpdate: 'Update failed. Refresh and check again.',
    user: 'User', project: 'Launch project',
    check: 'Check for updates', checking: 'Checking…', current: 'Up to date',
    available: 'Update available', unknown: 'Cannot compare versions. No reliable baseline or remote hash.',
    modified: 'Local changes detected.', noLocal: 'Local edit history is unknown.',
    unbound: 'Check the Skills.sh page before linking this skill.', link: 'Skills.sh page URL',
    review: 'Review source', bind: 'Confirm source', cancel: 'Cancel',
    network: 'Network unavailable. Try again.', source: 'Invalid link, unavailable source or skill name mismatch.',
    stale: 'The target changed or confirmation expired. Check again.', failed: 'Check failed. Refresh and try again.',
    unsafe: 'Unsafe path or invalid skill files.', busy: 'Another operation is in progress.',
  },
  zh: {
    update: '更新', reinstall: '重新安装以建立基准', confirm: '确认更新',
    confirmReinstall: '确认重新安装', accept: '替换本地文件', done: '更新完成，DSH 已验证。',
    folder: '将替换整个技能目录，包括本地新增的文件。', file: '将替换当前文件。',
    flat: '此版本包含附属文件，请从技能市场按目录安装。', discovery: 'DSH 验证失败，更新已回滚。',
    failedUpdate: '更新失败，请刷新后重新检查。', user: '用户级', project: '启动项目',
    check: '检查更新', checking: '检查中…', current: '已是最新',
    available: '有更新', unknown: '无法判断版本，缺少可信基准或远端哈希。',
    modified: '检测到本地修改。', noLocal: '无法判断本地修改。',
    unbound: '请核对该技能在 Skills.sh 的详情页后再绑定。', link: 'Skills.sh 详情页链接',
    review: '核对来源', bind: '确认绑定来源', cancel: '取消',
    network: '网络不可用，请重试。', source: '链接无效、来源失效或技能名称不匹配。',
    stale: '目标已变化或确认已过期，请重新检查。', failed: '检查失败，请刷新后重试。',
    unsafe: '路径或技能内容不安全。', busy: '有其他操作正在进行，请稍后重试。',
  },
}

export function Updates({ row, language, refresh }: {
  row: Target; language: 'en' | 'zh'; refresh: () => void
}) {
  const t = copy[language]
  const [url, setUrl] = useState('')
  const [info, setInfo] = useState<Result>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<keyof typeof t>()
  const [completed, setCompleted] = useState(false)
  async function send(body: Record<string, unknown>) {
    const updating = body.action === 'update' || body.action === 'reinstall' ||
      info.kind === 'update' || info.kind === 'reinstall'
    setCompleted(false)
    setBusy(true)
    setError(undefined)
    try {
      const response = await fetch('/skills-manager/action', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Skill-Manager': '1' },
        body: JSON.stringify({ scope: row.scope, key: row.path, ...body }),
      })
      const data = await response.json()
      if (!response.ok) {
        setInfo({})
        setError(data.code !== 'failed' && Object.hasOwn(t, data.code)
          ? data.code : updating ? 'failedUpdate' : 'failed')
      } else if (data.done && updating) {
        setCompleted(true)
        setInfo({})
        const check = await fetch('/skills-manager/action', {
          method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Skill-Manager': '1' },
          body: JSON.stringify({ action: 'check', scope: row.scope, key: row.path }),
        })
        const result = await check.json()
        if (check.ok) setInfo(result)
        else setError('failed')
      } else if (data.done) refresh()
      else if (data.warning) setInfo({ ...info, ...data })
      else setInfo(data)
    } catch {
      setInfo({})
      setError('network')
    } finally { setBusy(false) }
  }
  const style = { background: 'transparent', border: '1px solid var(--dsw-alias-settings-card-stroke)',
    color: 'var(--dsw-alias-link)', borderRadius: 8, padding: '5px 12px', cursor: 'pointer' }
  return <div style={{ marginTop: 10 }}>
    {row.source && info.token ? <div>
      <div><strong>{info.source}/{info.skillId}</strong> → {t[row.scope]} · {row.path}</div>
      <div>{row.path.includes('/') ? t.folder : t.file}</div>
      {info.warning && <strong role="alert">{info.warning === 'modified' ? t.modified : t.noLocal}</strong>}
      <div>
        <button type="button" style={style} disabled={busy}
          onClick={() => void send({ token: info.token, acceptChanges: !!info.warning })}>
          {info.warning ? t.accept : info.kind === 'reinstall' ? t.confirmReinstall : t.confirm}
        </button>
        <button type="button" style={style} disabled={busy}
          onClick={() => void send({ token: info.token, cancel: true })}>{t.cancel}</button>
      </div>
    </div> : row.source ? <button type="button" style={style} disabled={busy}
      onClick={() => void send({ action: 'check' })}>{t.check}</button> :
      info.token ? <div>
        <a href={'https://www.skills.sh/' + info.source + '/' + info.skillId}
          target="_blank" rel="noopener noreferrer">{info.source}/{info.skillId}</a> → {row.path}
        <div>
          <button type="button" style={style} disabled={busy}
            onClick={() => void send({ token: info.token })}>{t.bind}</button>
          <button type="button" style={style} disabled={busy}
            onClick={() => void send({ token: info.token, cancel: true })}>{t.cancel}</button>
        </div>
      </div> : <>
        <small>{t.unbound}</small>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          <input type="url" style={{ ...style, flex: 1, minWidth: 120, cursor: 'text', color: 'inherit' }}
            aria-label={t.link} placeholder={t.link} value={url} disabled={busy}
            onChange={e => setUrl(e.target.value)} />
          <button type="button" style={style} disabled={busy || !url.trim()}
            onClick={() => void send({ action: 'bind', url })}>{t.review}</button>
        </div>
      </>}
    {(info.status === 'available' || info.canReinstall) &&
      <button type="button" style={style} disabled={busy}
        onClick={() => void send({ action: info.canReinstall ? 'reinstall' : 'update' })}>
        {info.canReinstall ? t.reinstall : t.update}
      </button>}
    {completed && <div>{t.done}</div>}
    <div role="status">
      {busy ? t.checking : error ? t[error] : info.status && t[info.status]}
      {!busy && info.local === 'modified' && ' · ' + t.modified}
      {!busy && info.local === 'unknown' && ' · ' + t.noLocal}
    </div>
  </div>
}

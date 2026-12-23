import { useState } from 'react'

type Plan = {
  token: string; name: string; key: string; scope: 'user' | 'project'
  kind: 'install' | 'overwrite'; source: string | null; previous: string | null
  modified: boolean; conflicts: string[]
}
type Props = { language: 'en' | 'zh'; id: string }

const copy = {
  en: { install: 'Install', confirm: 'Confirm install', overwrite: 'Confirm overwrite', cancel: 'Cancel',
    changed: 'Local files changed or have no baseline. Replace the entire skill folder, including local edits?',
    replace: 'Replace local files', working: 'Working…', done: 'Installed · verified in DSH',
    collision: 'Other same-name files will be preserved', previous: 'Existing source', unknown: 'Unknown',
    source: 'Source unavailable or invalid skill.', failed: 'Operation failed. Check the source and local files.',
    unsafe: 'Unsafe path or incompatible local files.', stale: 'Target changed or confirmation expired. Try again.',
    discovery: 'DSH did not discover the skill. Installation rolled back.', user: 'User', project: 'Launch project' },
  zh: { install: '安装', confirm: '确认安装', overwrite: '确认覆盖', cancel: '取消',
    changed: '本地内容有修改或缺少基准。继续将替换整个技能目录，包括本地修改，是否继续？',
    replace: '替换本地文件', working: '处理中…', done: '已安装 · DSH 已识别',
    collision: '将保留其他同名文件', previous: '原来源', unknown: '未知',
    source: '来源失效或技能内容无效。', failed: '操作失败，请检查来源和本地文件。',
    unsafe: '路径不安全或本地文件不兼容。', stale: '目标已变化或确认已过期，请重试。',
    discovery: 'DSH 未识别新技能，安装已回滚。', user: '用户级', project: '启动项目' },
}

export function SkillAction({ language, id }: Props) {
  const t = copy[language]
  const [plan, setPlan] = useState<Plan>()
  const [warning, warn] = useState(false)
  const [pending, setPending] = useState(false)
  const [message, show] = useState<keyof typeof t>()
  async function send(cancel = false) {
    if (pending) return
    if (plan?.modified && !warning && !cancel) return warn(true)
    setPending(true)
    show(undefined)
    try {
      const response = await fetch('/skills-manager/action', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Skill-Manager': '1' },
        body: JSON.stringify(plan ? { token: plan.token, acceptChanges: warning, cancel }
          : { action: 'install', id }),
      })
      const result = await response.json()
      if (!response.ok) {
        setPlan(undefined)
        show(['source', 'stale', 'unsafe', 'discovery'].includes(result.code) ? result.code : 'failed')
      } else if (result.token) setPlan(result)
      else {
        setPlan(undefined)
        if (result.done) show('done')
      }
    } catch {
      setPlan(undefined)
      show('failed')
    } finally {
      warn(false)
      setPending(false)
    }
  }
  const button = { border: '1px solid var(--dsw-alias-settings-card-stroke)', borderRadius: 8,
    padding: '5px 12px', background: 'transparent', cursor: 'pointer', color: 'var(--dsw-alias-link)' }
  return <div style={{ marginTop: 10 }}>
    {plan && <div style={{ marginBottom: 8 }}>
      <strong>{plan.name}</strong> · {plan.source ?? t.unknown}
      <div>{t[plan.scope]} · <code>{plan.key}</code></div>
      {plan.kind === 'overwrite' && <div>{t.previous}: {plan.previous || t.unknown}</div>}
      {plan.conflicts.length > 0 && <div>{t.collision}: {plan.conflicts.join(', ')}</div>}
      {warning && <strong role="alert">{t.changed}</strong>}
    </div>}
    <button style={button} type="button" disabled={pending} onClick={() => void send()}>
      {pending ? t.working : !plan ? t.install : warning ? t.replace :
        plan.kind === 'overwrite' ? t.overwrite : t.confirm}
    </button>
    {plan && <button style={{ ...button, marginLeft: 8 }} disabled={pending}
      type="button" onClick={() => void send(true)}>{t.cancel}</button>}
    <span role="status" style={{ marginLeft: 10 }}>{message && t[message]}</span>
  </div>
}

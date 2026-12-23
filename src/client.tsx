import { useId, useRef, useState } from 'react'

import { Installed } from './Installed'

const en = {
  language: 'en',
  title: 'Skill Manager',
  market: 'Skill Market',
  installed: 'Installed',
  marketHint: 'Search and installation from Skills.sh are not available in this preview.',
}
type Key = keyof typeof en
type Translate = (key: Key) => string
const zh: typeof en = {
  language: 'zh',
  title: '技能管理',
  market: '技能市场',
  installed: '已安装',
  marketHint: '当前预览版暂未开放 Skills.sh 搜索与安装。',
}

// Narrow host contract for the web services consumed by this plugin.
interface Context {
  locale: {
    bind(namespace: string): Translate
    register(namespace: string, messages: { en: typeof en; zh: typeof en }): () => void
  }
  effect(register: () => () => void, label: string): void
  slots: {
    inject(name: string, register: () => () => void): void
    register(options: {
      name: 'settings.section'; id: string; order: number; label: () => string; locale: string
    }, component: typeof SkillManager): () => void
  }
}

export const inject = ['slots', 'locale']
const namespace = 'skillsManager'

export function apply(ctx: Context) {
  const t = ctx.locale.bind(namespace)
  ctx.effect(() => ctx.locale.register(namespace, { en, zh }), 'skills-manager: translations')
  ctx.slots.inject('settings.section', () => ctx.slots.register({
    name: 'settings.section',
    id: 'dsh-skills-manager',
    label: () => t('title'),
    order: 40,
    locale: namespace,
  }, SkillManager))
}

const tabs = ['market', 'installed'] as const

function SkillManager({ t }: { t: Translate }) {
  const id = useId()
  const [selected, select] = useState(0)
  const buttons = useRef<Array<HTMLButtonElement | null>>([])
  return (
    <section aria-labelledby={id} style={{ padding: '8px 0', color: 'var(--dsw-alias-label-primary)' }}>
      <h2 id={id} style={{ margin: '0 0 20px', fontSize: 18, fontWeight: 500 }}>{t('title')}</h2>
      <div role="tablist" aria-labelledby={id} style={{ display: 'flex', gap: 20 }}>
        {tabs.map((tab, index) => (
          <button key={tab} type="button" id={id + tab} role="tab"
            aria-controls={id + tab + '-panel'} aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            ref={el => { buttons.current[index] = el }}
            onClick={() => select(index)}
            onKeyDown={event => {
              const next = { ArrowLeft: (index + tabs.length - 1) % tabs.length,
                ArrowRight: (index + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[event.key]
              if (next === undefined) return
              event.preventDefault()
              select(next)
              buttons.current[next]?.focus()
            }}
            style={{ padding: '8px 2px', background: 'transparent', cursor: 'pointer',
              border: 0, borderBottom: '2px solid ' + (selected === index ? 'currentColor' : 'transparent'),
              color: selected === index ? 'var(--dsw-alias-link)' : 'inherit', fontSize: 14 }}>
            {t(tab)}
          </button>
        ))}
      </div>
      {tabs.map((tab, index) => (
        <div key={tab} role="tabpanel" id={id + tab + '-panel'} aria-labelledby={id + tab}
          hidden={index !== selected} tabIndex={0}
          style={{ marginTop: 16, padding: 20, borderRadius: 'var(--dsw-radius-xl)',
            border: '1px solid var(--dsw-alias-settings-card-stroke)',
            background: 'var(--dsw-alias-settings-card-fill)', fontSize: 14, lineHeight: 1.6 }}>
          {tab === 'installed' && selected === index ? <Installed language={t('language') === 'zh' ? 'zh' : 'en'} /> : tab === 'market' && t('marketHint')}
        </div>
      ))}
    </section>
  )
}

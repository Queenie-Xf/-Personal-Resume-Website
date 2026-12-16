import { useRef, useState } from 'react'
import type { MLCEngine } from '@mlc-ai/web-llm'
import { lookup, projects } from './knowledge'
import './ask.css'

type Turn = {
  q: string
  items: ReturnType<typeof lookup>['items']
  summary: string
}
const endpoint = import.meta.env.VITE_ASK_ENDPOINT || ''
let engine: MLCEngine | undefined
async function getModel(
  status: (s: string) => void,
  t: (a: string, b: string) => string,
) {
  if (!engine) {
    const { CreateMLCEngine } = await import('@mlc-ai/web-llm')
    engine = await CreateMLCEngine(
      'Qwen3-0.6B-q4f32_1-MLC',
      {
        initProgressCallback: (r) =>
          status(
            t('加载模型 ', 'Loading model ') +
              Math.round(r.progress * 100) +
              '%',
          ),
      },
      { context_window_size: 2048 },
    )
  }
  return engine
}
export function Ask({ zh, initial }: { zh: boolean; initial: number }) {
  const t = (cn: string, en: string) => (zh ? cn : en)
  const [history, set] = useState<Turn[]>([])
  const [scope, select] = useState<number[]>(initial < 0 ? [] : [initial])
  const [input, edit] = useState('')
  const [busy, status] = useState('')
  const [error, warn] = useState(false)
  const [local, enable] = useState(!!engine)
  const thread = useRef<HTMLDivElement>(null)
  const examples =
    scope[0] === 0
      ? [
          t('如何处理酒店查询？', 'How do hotel queries work?'),
          t('航班如何筛选？', 'How are flights filtered?'),
        ]
      : scope[0] === 1
        ? [
            t('天气是实时的吗？', 'Is the weather live?'),
            t('如何生成群公告？', 'How are announcements generated?'),
          ]
        : [
            t('比较 ChatDB 和 TrailMind', 'Compare ChatDB and TrailMind'),
            t('TrailMind 怎么处理天气？', 'How does TrailMind handle weather?'),
          ]
  async function send(q: string) {
    if (!q.trim() || busy) return
    edit('')
    const { ids, items } = lookup(q, scope, zh)
    select(ids)
    const turn = { q, items, summary: '' }
    const prior = history.slice(-5)
    set([...prior, turn])
    requestAnimationFrame(() =>
      thread.current?.lastElementChild?.scrollIntoView({ block: 'nearest' }),
    )
    if (!items.length) return
    if (endpoint && !local) {
      warn(false)
      status(t('正在查阅资料…', 'Reading sources…'))
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ q, ids, zh, previous: prior.at(-1)?.q || '' }),
          signal: AbortSignal.timeout(22000),
        })
        if (!response.ok) throw Error()
        const { answer } = await response.json()
        if (!answer) throw Error()
        set([...prior, { ...turn, summary: answer }])
      } catch {
        warn(true)
      } finally {
        status('')
      }
      return
    }
    if (!local) return
    status(t('正在整理…', 'Reading sources…'))
    try {
      const model = await getModel(status, t)
      status(t('生成中…', 'Generating…'))
      const result = await model.chat.completions.create({
        messages: [
          {
            role: 'system',
            content:
              'Answer briefly in ' +
              t('Chinese', 'English') +
              ' only using the supplied public notes. Do not invent personal responsibilities, motives, results or facts. If unsupported say unknown. No links. Notes: ' +
              items.map((x) => projects[x.i] + ': ' + x.body).join('\n'),
          },
          {
            role: 'user',
            content:
              (prior.length
                ? 'Previous question: ' + prior.at(-1)?.q + '\n'
                : '') +
              'Question: ' +
              q,
          },
        ],
        temperature: 0.1,
        max_tokens: 210,
        extra_body: { enable_thinking: false },
      })
      const summary = result.choices[0].message.content?.trim()
      if (summary) set([...prior, { ...turn, summary }])
    } catch {
      warn(true)
      enable(false)
    } finally {
      status('')
    }
  }
  return (
    <div className="projectAsk">
      <p>
        {t(
          '查阅公开项目资料，点击出处查看原文。',
          'Explore public project notes. Open any citation to inspect the source.',
        )}
      </p>
      <select
        aria-label={t('项目', 'Project')}
        value={scope.length === 1 ? scope[0] : -1}
        disabled={!!busy}
        onChange={(e) => {
          select(+e.target.value < 0 ? [] : [+e.target.value])
          set([])
        }}
      >
        <option value={-1}>{t('全部项目', 'All projects')}</option>
        {projects.map((p, i) => (
          <option key={p} value={i}>
            {p}
          </option>
        ))}
      </select>
      <div className="askExamples">
        {examples.map((q) => (
          <button disabled={!!busy} key={q} onClick={() => send(q)}>
            {q} ↗
          </button>
        ))}
      </div>
      <div ref={thread} className="askThread" aria-live="polite">
        {history.map(({ q, summary, items }, i) => (
          <article key={i + q}>
            <strong>{q}</strong>
            {summary && <p>Qwen · {summary}</p>}
            {!items.length && (
              <p>
                {t(
                  '公开资料不足，无法确认。可以选择一个项目，询问它的实现。',
                  'I can’t verify that from the public notes. Choose a project and ask about its implementation.',
                )}
              </p>
            )}
            {items.map((x) => (
              <div key={x.url}>
                {!summary && <p>{x.body}</p>}
                <a
                  href={
                    x.path === 'resume'
                      ? import.meta.env.BASE_URL + x.url
                      : x.url
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  {projects[x.i]} ·{' '}
                  {x.path === 'resume' ? x.url : x.path.split('/').pop()} ↗
                </a>
              </div>
            ))}
          </article>
        ))}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          send(input)
        }}
      >
        <input
          maxLength={240}
          value={input}
          onChange={(e) => edit(e.target.value)}
          aria-label={t('项目问题', 'Project question')}
          placeholder={t('输入问题或继续追问…', 'Ask a question or follow up…')}
        />
        <button disabled={!!busy || !input.trim()}>{t('发送', 'Send')}</button>
      </form>
      <small>
        {busy ||
          (error
            ? t(
                '模型不可用，已切回资料检索。',
                'Model unavailable. Using project notes.',
              )
            : local
              ? t(
                  '本地 AI 摘要可能出错，请核对来源。',
                  'Check AI summaries against the sources.',
                )
              : endpoint
                ? t(
                    '由 Cloudflare Qwen 处理本次和上次提问，请勿输入隐私信息。',
                    'Cloudflare Qwen receives this and the previous question. Avoid personal data.',
                  )
                : t('当前使用资料检索', 'Source search active'))}
      </small>
      {'gpu' in navigator && (
        <label>
          <input
            type="checkbox"
            checked={local}
            disabled={!!busy}
            onChange={(e) => {
              warn(false)
              enable(e.target.checked)
            }}
          />{' '}
          {t(
            '用本机 Qwen3 总结 · 首次提问需下载数百 MB',
            'Summarize with local Qwen3 · first question downloads hundreds of MB',
          )}
        </label>
      )}
    </div>
  )
}

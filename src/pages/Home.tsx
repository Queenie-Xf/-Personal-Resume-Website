import { useEffect, useRef, useState } from 'react'
import {
  ArrowUpRight,
  Download,
  Github,
  Mail,
  Sparkles,
  X,
  Mountain,
  Plus,
} from 'lucide-react'
import { contact, content, type Lang } from '../content'

const ids = ['about', 'projects', 'experience', 'skills', 'education']
function Sculpture({ zh }: { zh: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [mode, set] = useState(0)
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext('2d')!
    let frame = 0,
      last = -100,
      x = 0,
      y = 0,
      rx = 0,
      ry = 0
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    const { sin, cos, PI } = Math
    function draw(ms: number) {
      if (!reduce) frame = requestAnimationFrame(draw)
      if (ms - last < 32 || canvas.getBoundingClientRect().bottom < 0) return
      last = ms
      rx += (x - rx) * 0.105
      ry += (y - ry) * 0.105
      const time = reduce ? 0 : ms * 0.00038
      ctx.setTransform(2, 0, 0, 2, 440, 125)
      ctx.clearRect(-220, -63, 440, 126)
      ctx.globalCompositeOperation = 'lighter'
      for (let i = 0; i < 44; i++) {
        const v = (i / 44) * 2 * PI
        ctx.beginPath()
        for (let k = 0; k <= 210; k++) {
          const u = (k / 210) * 2 * PI
          const a = v + u * 3 + time
          const r = 1 + 0.24 * cos(a) + 0.13 * sin(3 * u + time)
          const X =
            mode === 0
              ? sin(u) * r
              : mode === 1
                ? sin(u) * cos(v)
                : cos(u) * cos(v)
          const Y =
            mode === 0
              ? sin(2 * u) * 0.67 + 0.31 * sin(a)
              : mode === 1
                ? cos(u)
                : sin(3 * u + time) * 0.58 + 0.28 * sin(v)
          const Z =
            mode === 0
              ? cos(u) * 0.57 + 0.2 * cos(a)
              : mode === 1
                ? sin(u) * sin(v)
                : sin(u) * cos(v)
          const angle = rx * 0.85 + 0.23 * sin(time) + 0.12
          const depth = Z * cos(angle) - X * sin(angle)
          const tilt = ry * 0.7 + 0.22 * cos(time)
          const px = (X * cos(angle) + Z * sin(angle)) * (mode === 1 ? 52 : 142)
          const py = (Y * cos(tilt) - depth * sin(tilt)) * 49
          ctx.lineTo(px, py)
          if (k === Math.floor((time * 45 + i * 17) % 210) && i % 3 === 0) {
            ctx.fillStyle = '#dceaff'
            ctx.fillRect(px - 1, py - 1, 2, 2)
          }
        }
        ctx.lineWidth = 0.62
        ctx.strokeStyle =
          'rgba(113,174,255,' + (0.21 + 0.15 * cos(v + time)) + ')'
        ctx.stroke()
      }
    }
    function move(e: PointerEvent) {
      const b = canvas.getBoundingClientRect()
      x = (e.clientX - b.left) / b.width - 0.5
      y = (e.clientY - b.top) / b.height - 0.5
    }
    function reset() {
      x = y = 0
    }
    canvas.addEventListener('pointermove', move)
    canvas.addEventListener('pointerleave', reset)
    draw(0)
    return () => {
      cancelAnimationFrame(frame)
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', reset)
    }
  }, [mode])
  return (
    <button className="sculpt" onClick={() => set((mode + 1) % 3)}>
      <canvas ref={ref} width="880" height="250" />
      <small>
        0{mode + 1} / 03　{zh ? '点击切换形态' : 'Switch form'} ↻
      </small>
    </button>
  )
}

function Lab({ trail, zh }: { trail: boolean; zh: boolean }) {
  const [value, set] = useState(trail ? 6 : 165)
  const hotels = [
    ['Pine House', 119],
    ['Cedar Inn', 149],
    ['Vista Lodge', 189],
  ] as const
  const matches = hotels.filter((h) => h[1] <= value)
  const points = Array.from({ length: value * 10 + 1 }, (_, i) => [
    i * 3.3,
    77 -
      i * 0.39 -
      9 * Math.sin(i * 0.15) -
      5 * Math.cos(i * 0.36) -
      3 * Math.sin(i * 0.82),
  ])
  const last = points[points.length - 1]
  const line = points.map((p) => p.join(',')).join(' ')
  return (
    <div className="lab">
      <label>
        {trail
          ? zh
            ? '徒步距离'
            : 'Distance'
          : zh
            ? '每晚上限'
            : 'Nightly budget'}
        <strong>{trail ? value + ' km' : '$' + value}</strong>
      </label>
      <input
        aria-label={trail ? 'Distance' : 'Budget'}
        type="range"
        min={trail ? 1 : 100}
        max={trail ? 12 : 220}
        step={trail ? 1 : 5}
        value={value}
        onChange={(e) => set(+e.target.value)}
      />
      {trail ? (
        <svg
          viewBox="0 0 400 94"
          width="100%"
          role="img"
          aria-label={zh ? '模拟海拔剖面' : 'Sample elevation'}
        >
          <defs>
            <linearGradient id="sky" x2="0" y2="1">
              <stop stopColor="#9ecaff" stopOpacity=".6" />
              <stop offset="1" stopColor="#759dee" stopOpacity=".03" />
            </linearGradient>
          </defs>
          <polygon
            points={'0,94 ' + line + ' ' + last[0] + ',94'}
            fill="url(#sky)"
          />
          <polyline
            points={line}
            fill="none"
            stroke="#bcd9ff"
            strokeWidth="2"
          />
          <circle cx={last[0]} cy={last[1]} r="4" fill="white" />
        </svg>
      ) : (
        <>
          <code>SELECT name FROM hotels WHERE price &lt;= {value};</code>
          {hotels.map(([name, price]) => (
            <div
              className="hotel"
              key={name}
              style={{ opacity: price <= value ? 1 : 0.42 }}
            >
              {name}
              <span style={{ width: price / 2.2 + '%' }} />${price}
            </div>
          ))}
        </>
      )}
      <small aria-live="polite">
        {zh ? '模拟数据' : 'SAMPLE'}　/　
        {trail
          ? (zh ? '预计用时 ' : 'Est. ') + value * 20 + ' min'
          : matches.length + (zh ? ' 家符合条件' : ' matches')}
      </small>
    </div>
  )
}
function Demo({ trail, zh }: { trail: boolean; zh: boolean }) {
  const [choice, set] = useState(0)
  const options = trail
    ? zh
      ? ['轻松散步', '想看山景']
      : ['Easy walk', 'Mountain views']
    : zh
      ? ['每晚低于 $150', '评分最高']
      : ['Under $150', 'Top rated']
  return (
    <div className="demo">
      <small>
        {zh ? '交互示例 · 模拟数据' : 'INTERACTIVE SAMPLE · MOCK DATA'}
      </small>
      <div className="row">
        {options.map((o, i) => (
          <button key={o} aria-pressed={choice === i} onClick={() => set(i)}>
            {o}
          </button>
        ))}
      </div>
      <div aria-live="polite" key={choice} className="fade">
        {trail ? (
          <>
            <svg viewBox="0 0 400 60" width="100%" aria-hidden="true">
              <path
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                d={
                  choice
                    ? 'M0 55 L74 36 95 40 168 10 223 23 250 5 330 32 400 42'
                    : 'M0 55 Q80 34 158 46 T300 42 L400 49'
                }
              />
            </svg>
            {choice
              ? 'Granite Ridge · 8.6 km · ↑ 540 m'
              : 'Lake Loop · 2.4 km · ↑ 35 m'}
          </>
        ) : (
          <>
            <code>
              {choice
                ? 'SELECT name, rating FROM hotels ORDER BY rating DESC LIMIT 1;'
                : 'SELECT name, price FROM hotels WHERE price < 150;'}
            </code>
            {choice ? 'Cedar Inn · ★ 4.9' : 'Pine House · $129'}
          </>
        )}
      </div>
    </div>
  )
}

export default function Home() {
  const [lang, language] = useState<Lang>('zh')
  const zh = lang === 'zh',
    t = content[lang]
  const [active, mark] = useState(0)
  const [panel, show] = useState('ask')
  const [answer, ask] = useState(-1)
  const dialog = useRef<HTMLDialogElement>(null)
  const labels = [
    zh ? '关于我' : 'About',
    zh ? '精选项目' : 'Selected work',
    t.experience.title,
    t.skills.title,
    t.education.title,
  ]
  const open = (name: string) => {
    show(name)
    ask(-1)
    dialog.current?.showModal()
  }
  useEffect(() => {
    document.documentElement.lang = zh ? 'zh-CN' : 'en'
    document.title = 'Xiang Fang · Applied AI' + (zh ? ' | 方向' : '')
  }, [zh])
  useEffect(() => {
    const scroll = () =>
      mark(
        innerHeight + scrollY >= document.documentElement.scrollHeight - 3
          ? 4
          : ids.reduce(
              (n, id, i) =>
                (document.getElementById(id)?.getBoundingClientRect().top ??
                  Infinity) <
                innerHeight * 0.32
                  ? i
                  : n,
              0,
            ),
      )
    scroll()
    window.addEventListener('scroll', scroll)
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  const questions = zh
    ? ['做过哪些 AI 项目？', '如何应用 RAG？', '怎样联系你？']
    : ['AI projects?', 'How have you used RAG?', 'Get in touch?']
  const answers = [
    zh
      ? '我用 ChatDB 将自然语言转换为数据库查询，用 TrailMind 根据对话推荐徒步路线。'
      : 'I built natural language database queries in ChatDB and conversational trail recommendations in TrailMind.',
    t.projects.items[1].highlights[1].text,
    contact.email,
  ]
  return (
    <div
      className="site"
      onPointerMove={(e) => {
        const target = (e.target as Element).closest<HTMLElement>(
          '.primary,.try,.ask',
        )
        if (target) {
          const box = target.getBoundingClientRect()
          target.style.setProperty(
            '--mx',
            (e.clientX - box.left - box.width / 2) * 0.14 + 'px',
          )
          target.style.setProperty(
            '--my',
            (e.clientY - box.top - box.height / 2) * 0.2 + 'px',
          )
        }
        e.currentTarget.style.setProperty('--x', e.clientX + 'px')
        e.currentTarget.style.setProperty('--y', e.clientY + 'px')
      }}
    >
      <header>
        <div className="row">
          <small>
            <i /> PORTFOLIO　/　XF
          </small>
          <button className="lang" onClick={() => language(zh ? 'en' : 'zh')}>
            {zh ? 'EN ↗' : '中文 ↗'}
          </button>
        </div>
        <h1>Xiang Fang</h1>
        <h2>
          Applied AI <span>&amp; Data Analytics</span>
        </h2>
        <p>
          {zh
            ? '方向 · 南加州大学应用数据科学硕士'
            : 'M.S. in Applied Data Science · USC'}
        </p>
        <Sculpture zh={zh} />
        <nav>
          {labels.map((label, i) => (
            <a
              href={'#' + ids[i]}
              aria-current={active === i ? 'location' : undefined}
              key={i}
            >
              <small>0{i + 1}</small>
              {label}
            </a>
          ))}
        </nav>
        <div className="row links">
          <a
            className="primary"
            download
            href={import.meta.env.BASE_URL + 'resume-' + lang + '.pdf'}
          >
            <Download size={16} />
            {zh ? '下载简历' : 'Resume'}
          </a>
          <a aria-label="GitHub" href={contact.githubUrl}>
            <Github />
          </a>
          <a aria-label="Email" href={'mailto:' + contact.email}>
            <Mail />
          </a>
        </div>
      </header>
      <main>
        {labels.map((title, i) => (
          <section id={ids[i]} key={i}>
            <h3>
              <small>0{i + 1} /</small>
              {title}
            </h3>
            {i === 0 && (
              <p className="intro">
                {zh
                  ? '我关注大语言模型如何帮助人们找到答案。从用一句话查询旅游数据库，到根据同行者的偏好推荐徒步路线，我把自然语言交互和检索技术用在具体的决策中。'
                  : 'I build AI tools that turn everyday questions into database queries and group conversations into trail recommendations. My work spans retrieval, conversational interfaces and analytics.'}
              </p>
            )}
            {i === 1 &&
              t.projects.items.map((p, j) => (
                <article key={j}>
                  <small>
                    {j
                      ? '02　/　RAG · RECOMMENDATION'
                      : '01　/　NATURAL LANGUAGE → SQL'}
                  </small>
                  <h4>{j ? 'TrailMind' : 'ChatDB'}</h4>
                  <p>
                    {j
                      ? zh
                        ? '把天气、路线指南和群聊偏好整合成出行建议。'
                        : 'Trail suggestions based on weather, guides and group preferences.'
                      : zh
                        ? '用日常语言查询旅行数据，自动生成 SQL 或 NoSQL 查询。'
                        : 'Ask travel questions in plain language and generate SQL or NoSQL queries.'}
                  </p>
                  <Lab trail={!!j} zh={zh} />
                  <div className="tags">
                    {p.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                  <div className="row">
                    <button className="try" onClick={() => open(String(j))}>
                      {zh ? '更多示例' : 'More samples'}{' '}
                      <ArrowUpRight size={16} />
                    </button>
                    {!j && (
                      <a href={contact.githubUrl + '/query-chatDB'}>GitHub ↗</a>
                    )}
                  </div>
                  <details>
                    <summary>
                      {zh ? '项目详情' : 'Case study'}
                      <Plus size={17} />
                    </summary>
                    <div className="fade">
                      <small>{p.period}</small>
                      {p.highlights.map((h) => (
                        <p key={h.label}>
                          <b>{h.label}</b>　{h.text}
                        </p>
                      ))}
                    </div>
                  </details>
                </article>
              ))}
            {i === 2 &&
              t.experience.items.map((e) => (
                <details key={e.company}>
                  <summary>
                    <div>
                      <small>{e.period}</small>
                      <h5>{e.company}</h5>
                      {e.role}
                    </div>
                    <Plus />
                  </summary>
                  <div className="fade">
                    {e.points.map((point) => (
                      <p key={point}>{point}</p>
                    ))}
                  </div>
                </details>
              ))}
            {i === 3 &&
              t.skills.groups.map((g) => (
                <div key={g.title}>
                  <b>{g.title}</b>
                  <div className="tags">
                    {g.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </div>
                </div>
              ))}
            {i === 4 &&
              t.education.items.map((e) => (
                <div key={e.school}>
                  <small>{e.period}</small>
                  <h5>{e.school}</h5>
                  <p>{e.degree}</p>
                </div>
              ))}
          </section>
        ))}
        <footer>
          <a href={'mailto:' + contact.email}>{contact.email} ↗</a>
          <button aria-label="Beyond work" onClick={() => open('secret')}>
            <Mountain size={18} />
          </button>
        </footer>
      </main>
      <button className="ask" onClick={() => open('ask')}>
        <Sparkles size={16} /> Ask Xiang
      </button>
      <dialog
        ref={dialog}
        aria-labelledby="dialog-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div className="inside">
          <button
            aria-label={zh ? '关闭' : 'Close'}
            className="close"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          <h4 id="dialog-title">
            {panel === 'ask'
              ? 'Ask Xiang'
              : panel === 'secret'
                ? 'Beyond work'
                : panel === '0'
                  ? 'ChatDB'
                  : 'TrailMind'}
          </h4>
          {panel === 'ask' ? (
            <>
              <p>
                {zh
                  ? '前端预览 · 预设问答，尚未接入模型'
                  : 'Preview · Preset answers, no live model'}
              </p>
              {questions.map((q, i) => (
                <button className="question" key={q} onClick={() => ask(i)}>
                  {q} ↗
                </button>
              ))}
              <p aria-live="polite">{answers[answer]}</p>
            </>
          ) : panel === 'secret' ? (
            <>
              <Mountain size={72} />
              <p>
                {zh
                  ? '你发现了我的隐藏路线。离开电脑后，我喜欢攀岩，研究下一步该踩哪里。'
                  : 'You found the hidden route. Away from the keyboard, I like climbing and figuring out the next foothold.'}
              </p>
            </>
          ) : (
            <Demo key={panel} trail={panel === '1'} zh={zh} />
          )}
        </div>
      </dialog>
    </div>
  )
}

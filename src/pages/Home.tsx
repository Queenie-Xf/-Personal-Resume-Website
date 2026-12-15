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
const grip = (i: number) => [34 + 38 * i, 83 - 6 * i + (i % 2 ? -6 : 0)]
const ledge = (i: number) => [34 + 38 * i, 169 - 6 * i + (i % 2 ? 0 : -9)]
function Boulder({ zh, labels }: { zh: boolean; labels: string[] }) {
  const [position, place] = useState(0)
  const [target, aim] = useState(0)
  const pos = useRef(0)
  const [peek, preview] = useState<number | null>(null)
  useEffect(() => {
    const goal = target * 2
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pos.current = goal
      place(goal)
      return
    }
    let id = 0,
      previous = performance.now()
    function step(now: number) {
      const delta = goal - pos.current
      pos.current +=
        Math.sign(delta) *
        Math.min(Math.abs(delta), Math.min(50, now - previous) / 570)
      previous = now
      place(pos.current)
      if (pos.current !== goal) id = requestAnimationFrame(step)
    }
    id = requestAnimationFrame(step)
    return () => cancelAnimationFrame(id)
  }, [target])
  const n = Math.floor(position),
    f = position - n
  const ease = (u: number) => {
    const a = Math.max(0, Math.min(1, u))
    return a * a * (3 - 2 * a)
  }
  const body = n + ease(f),
    x = 53 + 38 * body,
    y = 129 - 6 * body - 3 * Math.sin(Math.PI * f)
  const done = position === target * 2
  function limb(side: number, leg: boolean) {
    const t = ease(
      (f - (leg ? (side > 0 ? 0.25 : 0.54) : side > 0 ? 0 : 0.36)) / 0.46,
    )
    const get = leg ? ledge : grip
    const a = get(n + (side > 0 ? 1 : 0)),
      b = get(n + (side > 0 ? 2 : 1))
    const endX = a[0] + (b[0] - a[0]) * t,
      endY = a[1] + (b[1] - a[1]) * t - 10 * Math.sin(t * Math.PI)
    const sx = x + side * 8,
      sy = y - (leg ? 0 : 26)
    const dx = endX - sx,
      dy = endY - sy,
      d = Math.max(1, Math.hypot(dx, dy))
    const bend =
      Math.sqrt(Math.max(0, (leg ? 26 : 23) ** 2 - (d * d) / 4)) *
      side *
      (leg ? -1 : 1)
    const mx = (sx + endX) / 2 - (dy / d) * bend,
      my = (sy + endY) / 2 + (dx / d) * bend
    return (
      <g strokeLinecap="round" strokeLinejoin="round">
        <path
          d={
            'M' + sx + ' ' + sy + 'L' + mx + ' ' + my + 'L' + endX + ' ' + endY
          }
          stroke={leg ? '#8296b8' : '#edbf9f'}
          strokeWidth={leg ? 10 : 6}
          fill="none"
        />
        {leg ? (
          <path
            d={'M' + endX + ' ' + endY + 'l' + side * 6 + ' 0'}
            stroke="#182031"
            strokeWidth="7"
          />
        ) : (
          <circle cx={endX} cy={endY} r="4" fill="#ffd2ae" />
        )}
      </g>
    )
  }
  return (
    <div className="boulder">
      <div className="wall">
        <svg viewBox="0 0 420 190" width="100%" aria-hidden="true">
          <defs>
            <pattern
              id="bolts"
              width="21"
              height="21"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="9" cy="9" r="1.2" fill="#101622" opacity=".5" />
            </pattern>
            <linearGradient id="stone" x2="1" y2="1">
              <stop stopColor="#435164" />
              <stop offset="1" stopColor="#27313f" />
            </linearGradient>
            <g id="hold">
              <path
                d="M-13 1Q-12 -6 2 -7Q14 -7 13 0L6 8L-7 7Z"
                fill="currentColor"
              />
              <path
                d="M-12 1L6 1 13 -1 6 8 -7 7Z"
                fill="#18293e"
                opacity=".36"
              />
              <circle r="1.5" fill="#28303e" />
            </g>
          </defs>
          <rect width="420" height="190" fill="url(#stone)" />
          <path
            d="M0 0H235L0 134ZM420 92L268 190H420Z"
            fill="#8fa1bc"
            opacity=".12"
          />
          <path
            d="M0 0L166 0 102 51ZM420 190H306L383 134Z"
            fill="#111b2f"
            opacity=".24"
          />
          <rect width="420" height="190" fill="url(#bolts)" />
          {Array.from({ length: 10 }, (_, i) => (
            <g key={i}>
              <use
                href="#hold"
                transform={
                  'translate(' +
                  ledge(i) +
                  ') rotate(' +
                  (i % 2 ? 12 : -15) +
                  ') scale(.68)'
                }
                color="#c1cfeb"
              />
              <use
                href="#hold"
                transform={
                  'translate(' +
                  grip(i) +
                  ') rotate(' +
                  (i % 2 ? -14 : 18) +
                  ')'
                }
                color={i % 2 ? '#ffad82' : '#b2c9f6'}
              />
              <use
                href="#hold"
                transform={
                  'translate(' +
                  (20 + 42 * i) +
                  ' ' +
                  (i % 2 ? 112 - i * 5 : 28 + i * 16) +
                  ') rotate(' +
                  i * 41 +
                  ') scale(.52)'
                }
                color="#708090"
              />
            </g>
          ))}
          {limb(-1, true)}
          {limb(1, true)}
          {limb(-1, false)}
          {limb(1, false)}
          <g
            transform={
              'translate(' +
              x +
              ' ' +
              y +
              ') rotate(' +
              (-6 + 9 * Math.sin(body * Math.PI)) +
              ')'
            }
          >
            <path
              d="M-11 -27Q0 -34 11 -27L8 -9 12 1Q0 8 -12 1L-8 -9Z"
              fill="#f1eee5"
            />
            <path d="M-12 -3H12L10 5Q0 9 -10 5Z" fill="#8296b8" />
            <rect x="-7" y="-5" width="13" height="11" rx="3" fill="#de815d" />
            <circle cy="-38" r="10" fill="#efba98" />
            <circle cx="-2" cy="-39" r="10" fill="#191e29" />
            <circle cx="-10" cy="-41" r="5" fill="#111725" />
            <path
              d="M-10 -42Q-22 -40 -17 -22Q-10 -24 -12 -35Z"
              fill="#181c26"
            />
          </g>
          {done && target === 4 && (
            <g className="summit">
              {Array.from({ length: 9 }, (_, i) => (
                <path
                  key={i}
                  d="M380 5v6"
                  transform={'rotate(' + i * 40 + ' 380 24)'}
                  stroke="#ffcf93"
                  strokeWidth="2"
                />
              ))}
            </g>
          )}
        </svg>
        {labels.map((l, i) => (
          <button
            key={i}
            aria-label={l}
            aria-pressed={target === i}
            title={l}
            style={{
              left: grip(i * 2 + 1)[0] / 4.2 + '%',
              top: grip(i * 2 + 1)[1] / 1.9 + '%',
            }}
            onMouseEnter={() => preview(i)}
            onMouseLeave={() => preview(null)}
            onClick={() => aim(i)}
          >
            <span>{i + 1}</span>
          </button>
        ))}
      </div>
      <div className="climbBar">
        <span>
          {peek !== null && peek !== target
            ? labels[peek]
            : !done
              ? zh
                ? '攀爬中…'
                : 'Climbing…'
              : target === 4
                ? zh
                  ? '完攀！'
                  : 'Top!'
                : zh
                  ? '点击数字岩点'
                  : 'Tap a hold'}
        </span>
        <button
          aria-label={zh ? '上一站' : 'Previous'}
          onClick={() => aim(target ? target - 1 : 4)}
        >
          ←
        </button>
        <button
          aria-label={zh ? '下一站' : 'Next'}
          onClick={() => aim((target + 1) % 5)}
        >
          →
        </button>
        <a href={'#' + ids[target]}>{labels[target]} ↗</a>
      </div>
    </div>
  )
}
function Lab({ trail, zh }: { trail: boolean; zh: boolean }) {
  const [v, set] = useState(trail ? 7 : 165)
  const [only, filter] = useState(false)
  const hotels = [
    ['Pine House', 119],
    ['Cedar Inn', 149],
    ['Vista Lodge', 189],
  ] as const
  const matches = hotels.filter((h) => h[1] <= v)
  const heights = Array.from({ length: 121 }, (_, i) =>
    Math.round(
      200 +
        3 * i +
        65 * Math.sin(i * 0.15) +
        28 * Math.cos(i * 0.36) +
        12 * Math.sin(i * 0.82),
    ),
  )
  const path = heights.map((h, i) => i * 3 + ',' + (130 - h / 5)).join(' ')
  const title = trail
    ? zh
      ? '路线海拔图'
      : 'Elevation profile'
    : zh
      ? '每晚房价对比'
      : 'Nightly rates'
  return (
    <div className="chart">
      <div className="cap">
        <b>{title}</b>
        <span>{zh ? '模拟数据' : 'Sample data'}</span>
      </div>
      {trail ? (
        <>
          <svg
            viewBox="-3 0 366 144"
            width="100%"
            role="img"
            aria-label={title}
          >
            <defs>
              <clipPath id="distance">
                <rect width={v * 30} height="130" />
              </clipPath>
            </defs>
            {[200, 400, 600].map((h) => (
              <g key={h}>
                <path
                  d={'M38 ' + (130 - h / 5) + 'H360'}
                  stroke="#a7b5b1"
                  strokeDasharray="2 4"
                />
                <text y={134 - h / 5}>{h}m</text>
              </g>
            ))}
            <polygon points={'0,124 ' + path + ' 360,124'} fill="#d3dad6" />
            <polygon
              points={'0,124 ' + path + ' 360,124'}
              fill="#769c94"
              clipPath="url(#distance)"
            />
            <polyline
              points={path}
              stroke="#264f50"
              strokeWidth="2"
              fill="none"
            />
            <path
              d={'M' + v * 30 + ' 4 V124'}
              stroke="#984832"
              strokeDasharray="4 3"
            />
            <circle
              cx={v * 30}
              cy={130 - heights[v * 10] / 5}
              r="4"
              fill="#a13f24"
            />
            {[0, 3, 6, 9, 12].map((x) => (
              <text
                key={x}
                x={30 * x}
                y="141"
                textAnchor={x === 0 ? 'start' : x === 12 ? 'end' : 'middle'}
              >
                {x} km
              </text>
            ))}
          </svg>
          <div>
            {zh ? '终点海拔' : 'Elevation'} {heights[v * 10]} m ·{' '}
            {zh ? '预计' : 'Est.'} {v * 20} min
          </div>
        </>
      ) : (
        <>
          {hotels.map(([name, price]) =>
            only && price > v ? null : (
              <button
                key={name}
                className="bar"
                onClick={() => set(price)}
                aria-label={name + ' $' + price}
              >
                <span>{name}</span>
                <span className="track">
                  <span
                    style={{
                      width: price / 2.2 + '%',
                      background: price <= v ? '#426484' : '#bdbbb6',
                    }}
                  />
                  <em style={{ left: v / 2.2 + '%' }} />
                </span>
                ${price}
              </button>
            ),
          )}
          {only && !matches.length && (
            <p>{zh ? '没有符合预算的酒店' : 'No matches'}</p>
          )}
          <div className="cap">
            <span>
              {matches.length}/3 {zh ? '符合预算' : 'within budget'}
            </span>
            <button aria-pressed={only} onClick={() => filter(!only)}>
              {only
                ? zh
                  ? '显示全部'
                  : 'Show all'
                : zh
                  ? '只看符合项'
                  : 'Filter results'}
            </button>
          </div>
        </>
      )}
      <label>
        {trail
          ? zh
            ? '拖动调整距离'
            : 'Distance'
          : zh
            ? '拖动调整预算'
            : 'Budget'}
        <strong>{trail ? v + ' km' : '$' + v}</strong>
        <input
          type="range"
          min={trail ? 1 : 100}
          max={trail ? 12 : 220}
          value={v}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      {!trail && <code>SELECT name FROM hotels WHERE price &lt;= {v};</code>}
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
        <Boulder zh={zh} labels={labels} />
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
                <article id={j ? 'trailmind' : 'chatdb'} key={j}>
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
                    <div className="results">
                      {e.metrics.map((m) => (
                        <div key={m.label}>
                          <strong>{m.value}</strong>
                          {m.label}
                        </div>
                      ))}
                    </div>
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

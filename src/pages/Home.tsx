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
type Point = [number, number]
const stations: Point[] = [
  [4, 0],
  [2, 2],
  [6, 4],
  [3, 6],
  [5, 8],
]
const spot = (col: number, row: number): Point => [col * 40, -row * 40]
const directions: Record<string, Point> = {
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
}
function Boulder({ zh, labels }: { zh: boolean; labels: string[] }) {
  const [position, place] = useState<Point>([4, 0])
  const [visited, visit] = useState([0])
  const goal = useRef<Point>([4, 0])
  const pos = useRef<Point>([4, 0])
  const held = useRef<Point | null>(null)
  const field = useRef<HTMLDivElement>(null)
  const frame = useRef(0)
  const last = useRef(0)
  const links = ['about', 'chatdb', 'trailmind', 'experience', 'education']
  const names = [labels[0], 'ChatDB', 'TrailMind', labels[2], labels[4]]
  function move(dx: number, dy: number) {
    const [a, b] = pos.current
    go(Math.round(a) + dx, Math.round(b) + dy)
  }
  function go(a: number, b: number) {
    goal.current = [Math.max(0, Math.min(8, a)), Math.max(0, Math.min(8, b))]
    if (frame.current) return
    last.current = performance.now()
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    function tick(time: number) {
      const p: Point = [...pos.current]
      const axis =
        p[0] % 1 ? 0 : p[1] % 1 ? 1 : p[1] !== goal.current[1] ? 1 : 0
      const diff = goal.current[axis] - p[axis]
      const step = reduced ? 1 : Math.min(time - last.current, 50) / 310
      last.current = time
      const edge = diff > 0 ? Math.floor(p[axis]) + 1 : Math.ceil(p[axis]) - 1
      p[axis] =
        Math.abs(edge - p[axis]) <= step && diff
          ? edge
          : p[axis] + Math.sign(diff) * Math.min(step, Math.abs(diff))
      pos.current = p
      place(p)
      if (Number.isInteger(p[0]) && Number.isInteger(p[1])) {
        const i = stations.findIndex(([u, v]) => u === p[0] && v === p[1])
        if (i >= 0) {
          visit((old) => (old.includes(i) ? old : [...old, i]))
          if (p[0] === goal.current[0] && p[1] === goal.current[1]) {
            held.current = null
            drag.current = null
            const destination = document.getElementById(links[i])
            if (destination) {
              destination.focus({ preventScroll: true })
              history.replaceState(null, '', '#' + links[i])
              destination.scrollIntoView({
                block: 'start',
                behavior: reduced ? 'instant' : 'smooth',
              })
            }
          }
        }
        if (held.current) {
          const [dx, dy] = held.current
          move(dx, dy)
        }
      }
      frame.current =
        p[0] === goal.current[0] && p[1] === goal.current[1]
          ? 0
          : requestAnimationFrame(tick)
    }
    frame.current = requestAnimationFrame(tick)
  }
  useEffect(() => {
    const stop = () => {
      held.current = null
    }
    window.addEventListener('blur', stop)
    return () => {
      cancelAnimationFrame(frame.current)
      window.removeEventListener('blur', stop)
    }
  }, [])
  const [cx, cy] = position
  const horizontal = !!(cx % 1)
  const n = Math.floor(horizontal ? cx : cy),
    f = (horizontal ? cx : cy) - n
  const ease = (v: number) => {
    const u = Math.max(0, Math.min(1, v))
    return u * u * (3 - 2 * u)
  }
  const body = n + ease(f)
  const x = 40 * (horizontal ? body : cx),
    y = -40 * (horizontal ? cy : body)
  const camX = Math.max(-56, Math.min(16, x - 180)),
    camY = y - 176
  const here = stations.findIndex(([a, b]) => a === cx && b === cy)
  const next = stations.findIndex((_, i) => !visited.includes(i))
  const drag = useRef<[number, number, number, number] | null>(null)
  function limb(side: number, leg: boolean) {
    const t = ease(
      (f - (leg ? (side > 0 ? 0.26 : 0.53) : side > 0 ? 0 : 0.32)) / 0.47,
    )
    const endX =
      (horizontal ? (n + t) * 40 : x) +
      side * 20 +
      (horizontal ? 0 : side * 7 * Math.sin(t * Math.PI))
    const endY =
      (horizontal ? y : -(n + t) * 40) +
      (leg ? 40 : -40) -
      Math.sin(t * Math.PI) * 6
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
    <div className="boulder" id="climb">
      <div className="routeHead">
        <b>{zh ? '攀岩探索' : 'Climb to explore'}</b>
        <span>{visited.length} / 5</span>
        <button
          onClick={() => {
            held.current = null
            cancelAnimationFrame(frame.current)
            frame.current = 0
            pos.current = [4, 0]
            place([4, 0])
            visit([0])
          }}
        >
          {zh ? '重新开始' : 'Reset'} ↻
        </button>
        <a href="#about">{zh ? '跳过' : 'Skip'} ↓</a>
      </div>
      <div
        ref={field}
        className="field"
        tabIndex={0}
        role="group"
        aria-label={zh ? '攀岩墙，方向键移动' : 'Climbing wall, use arrow keys'}
        onKeyDown={(e) => {
          const d =
            directions[e.key] ||
            directions[
              (
                {
                  w: 'ArrowUp',
                  a: 'ArrowLeft',
                  s: 'ArrowDown',
                  d: 'ArrowRight',
                } as Record<string, string>
              )[e.key.toLowerCase()]
            ]
          if (d) {
            e.preventDefault()
            if (!e.repeat) {
              held.current = d
              move(...d)
            }
          }
        }}
        onKeyUp={() => (held.current = null)}
        onBlur={() => (held.current = null)}
        onPointerDown={(e) => {
          e.currentTarget.focus({ preventScroll: true })
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = [e.clientX, e.clientY, cx, cy]
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          const [a, b] = drag.current
          if (Math.hypot(e.clientX - a, e.clientY - b) < 8) return
          const scale = 360 / e.currentTarget.clientWidth
          go(
            Math.round(drag.current[2] + ((e.clientX - a) * scale) / 40),
            Math.round(drag.current[3] - ((e.clientY - b) * scale) / 40),
          )
        }}
        onPointerCancel={() => (drag.current = null)}
        onPointerUp={(e) => {
          if (!drag.current) return
          if (
            Math.hypot(
              e.clientX - drag.current[0],
              e.clientY - drag.current[1],
            ) >= 8
          ) {
            drag.current = null
            return
          }
          const r = e.currentTarget.getBoundingClientRect()
          const a = camX + ((e.clientX - r.left) * 360) / r.width,
            b = camY + ((e.clientY - r.top) * 360) / r.width
          drag.current = null
          const idx = stations.findIndex(
            ([u, v]) =>
              Math.abs(u * 40 - a) < 44 && Math.abs(-40 * v - 65 - b) < 16,
          )
          if (idx >= 0) go(...stations[idx])
          else go(Math.round(a / 40), Math.round(-(b + 20) / 40))
        }}
      >
        <svg
          viewBox={[camX, camY, 360, 278].join(' ')}
          width="100%"
          aria-hidden="true"
        >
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
          <rect x="-100" y="-540" width="540" height="680" fill="url(#stone)" />
          {Array.from({ length: 6 }, (_, i) => (
            <g key={i} transform={'translate(0 ' + (90 - i * 122) + ')'}>
              <path
                d="M-90 0L120 -122 400 -48 240 0Z"
                fill="#b9cfe9"
                opacity=".08"
              />
              <path d="M-90 0L120 -122 42 -32Z" fill="#152438" opacity=".35" />
              <path
                d="M215 -100L400 -48 265 -29Z"
                fill="#abbfd7"
                opacity=".12"
              />
            </g>
          ))}
          <rect x="-100" y="-540" width="540" height="680" fill="url(#bolts)" />
          <path d="M-90 70H450V130H-90Z" fill="#182534" />
          <path d="M-90 70H450" stroke="#8596ae" strokeWidth="4" />
          <polyline
            points={stations.map(([a, b]) => spot(a, b).join(',')).join(' ')}
            stroke="#ffcca5"
            strokeDasharray="3 6"
            strokeWidth="1.6"
            fill="none"
            opacity=".7"
          />
          {Array.from({ length: 110 }, (_, i) => {
            const a = i % 10,
              b = Math.floor(i / 10) - 1
            return (
              <use
                key={i}
                href="#hold"
                transform={
                  'translate(' +
                  (a * 40 - 20) +
                  ' ' +
                  -40 * b +
                  ') rotate(' +
                  (((i * 73) % 65) - 32) +
                  ') scale(' +
                  (i % 3 === 0 ? 0.68 : 0.84) +
                  ')'
                }
                color={
                  ['#b8caec', '#93c6bc', '#e2a68e', '#a9aaca'][
                    (a * 5 + b * 3 + 4) % 4
                  ]
                }
              />
            )
          })}
          {stations.map(([a, b], i) => (
            <g
              key={i}
              transform={'translate(' + a * 40 + ' ' + (-b * 40 - 65) + ')'}
            >
              <rect
                x="-43"
                y="-11"
                width="86"
                height="22"
                rx="11"
                fill={visited.includes(i) ? '#c5f0df' : '#ffccaa'}
              />
              <text
                fill="#192635"
                textAnchor="middle"
                y="4"
                fontSize="11"
                fontWeight="600"
              >
                {visited.includes(i) ? '✓ ' : i + 1 + ' '}
                {names[i]}
              </text>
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
        </svg>
      </div>
      <div className="routeFoot">
        <span aria-live="polite">
          {here >= 0 ? (
            <a href={'#' + links[here]}>{names[here]} ↗</a>
          ) : zh ? (
            '攀爬中'
          ) : (
            'Traversing'
          )}
        </span>
        {next >= 0 ? (
          <button onClick={() => go(...stations[next])}>
            {zh ? '攀向 ' : 'Climb to '}
            {names[next]} →
          </button>
        ) : (
          <strong>{zh ? '完攀！' : 'Route complete!'}</strong>
        )}
      </div>
      <div className="pad">
        {Object.entries(directions).map(([key, d], i) => (
          <button
            key={key}
            aria-label={key}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              held.current = d
              move(...d)
            }}
            onLostPointerCapture={() => (held.current = null)}
            onClick={(e) => {
              if (!e.detail) move(...d)
            }}
          >
            {['↑', '↓', '←', '→'][i]}
          </button>
        ))}
        <span>{zh ? '拖动小人 · 长按方向键' : 'Drag · Hold arrows'}</span>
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
                  stroke="#586673"
                  strokeDasharray="2 4"
                />
                <text y={134 - h / 5}>{h}m</text>
              </g>
            ))}
            <polygon points={'0,124 ' + path + ' 360,124'} fill="#303d48" />
            <polygon
              points={'0,124 ' + path + ' 360,124'}
              fill="#497472"
              clipPath="url(#distance)"
            />
            <polyline
              points={path}
              stroke="#abebdc"
              strokeWidth="2"
              fill="none"
            />
            <path
              d={'M' + v * 30 + ' 4 V124'}
              stroke="#ffba94"
              strokeDasharray="4 3"
            />
            <circle
              cx={v * 30}
              cy={130 - heights[v * 10] / 5}
              r="4"
              fill="#ffba94"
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
                      background: price <= v ? '#9ebee5' : '#526175',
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
        <a className="play" href="#climb">
          <Mountain size={18} />
          {zh ? '攀岩探索' : 'Explore the wall'} ↗
        </a>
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
        <Boulder zh={zh} labels={labels} />
        {labels.map((title, i) => (
          <section id={ids[i]} key={i} tabIndex={-1}>
            <h3>
              <small>0{i + 1} /</small>
              {title}
              {[0, 2, 4].includes(i) && (
                <a className="resumeClimb" href="#climb">
                  {zh ? '继续攀爬' : 'Resume climb'} ↑
                </a>
              )}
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
                <article tabIndex={-1} id={j ? 'trailmind' : 'chatdb'} key={j}>
                  <small>
                    {j
                      ? '02　/　RAG · RECOMMENDATION'
                      : '01　/　NATURAL LANGUAGE → SQL'}
                  </small>
                  <a className="resumeClimb" href="#climb">
                    {zh ? '继续攀爬' : 'Resume climb'} ↑
                  </a>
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

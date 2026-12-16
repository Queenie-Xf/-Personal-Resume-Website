import { useEffect, useState, useRef } from 'react'
import { Figure } from './Figure'
import {
  stops,
  centers,
  stepCount,
  levels,
  heightAt,
  path,
  smooth,
  mix,
  grasp,
  direction,
  waypoint,
  grips,
  poseNames,
  setup,
  paddles,
  beta,
} from './route'
export function Ascent({
  zh,
  preview,
  focus,
}: {
  zh: boolean
  preview: number
  focus: (i: number) => void
}) {
  const [tried, markTried] = useState(false)
  const [replay, play] = useState(0)
  const [repeatStep, repeat] = useState<number | null>(null)
  const task = useRef(0)
  useEffect(() => () => cancelAnimationFrame(task.current), [])
  function replayMove() {
    cancelAnimationFrame(task.current)
    play((v) => v + 1)
    if (index !== 2 || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    const start = performance.now()
    function step(now: number) {
      const fraction = (now - start) / 1890
      if (fraction >= 1) {
        repeat(null)
        return
      }
      repeat(7 + fraction * 3)
      task.current = requestAnimationFrame(step)
    }
    task.current = requestAnimationFrame(step)
  }
  const [p, set] = useState(0)
  const [phone, setPhone] = useState(() => window.innerWidth <= 650)
  const [assist, toggle] = useState(true)
  const names = zh
    ? [
        '起点',
        '关于我',
        'ChatDB',
        'TrailMind',
        '工作经历',
        '专业技能',
        '教育背景',
        '联系我',
      ]
    : [
        'Base',
        'About',
        'ChatDB',
        'TrailMind',
        'Experience',
        'Skills',
        'Education',
        'Contact',
      ]
  useEffect(() => {
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let current = 0,
      goal = 0,
      frame = 0,
      then = performance.now()
    function animate(now: number) {
      const dt = Math.max(1, Math.min(50, now - then))
      then = now
      const diff = goal - current
      current =
        reduced.matches || Math.abs(diff) < 0.003
          ? goal
          : goal === 0 && current < 0.01
            ? 0
            : goal === 10 && current >= 6.95 && current < 10
              ? Math.min(10, current + dt / 630)
              : goal === 10 && current < 6.95
                ? Math.min(7, current + diff * (1 - Math.exp(-dt / 105)))
                : current + diff * (1 - Math.exp(-dt / 105))
      set(current)
      frame = current === goal ? 0 : requestAnimationFrame(animate)
    }
    function sync() {
      setPhone(innerWidth <= 650)
      const max = document.documentElement.scrollHeight - innerHeight
      const offsets = stops.map((s, i) =>
        i === 0
          ? 0
          : i === stops.length - 1
            ? max
            : Math.min(
                max - 1,
                document.getElementById(s)!.getBoundingClientRect().top +
                  scrollY -
                  76,
              ),
      )
      let i = 0
      while (i < offsets.length - 2 && scrollY >= offsets[i + 1]) i++
      // Give each pose a reading zone on both sides of its anchor.
      // Interpolate only in the gap, so small swipes don't restart a move.
      const span = Math.max(1, offsets[i + 1] - offsets[i])
      const after = i === 0 ? 0 : Math.min(span * 0.32, innerHeight * 0.3)
      const before = Math.min(span * 0.42, innerHeight * 0.36)
      const progress = (scrollY - offsets[i] - after) / (span - after - before)
      goal = (i + Math.max(0, Math.min(1, progress))) * stepCount
      if (i === 0 && scrollY > 0)
        goal = Math.max(goal, Math.min(1, scrollY / 95))
      if (!frame) {
        then = performance.now()
        frame = requestAnimationFrame(animate)
      }
    }
    function key(e: KeyboardEvent) {
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.querySelector('dialog[open]') ||
        (e.target as Element).closest(
          'input,button,textarea,select,[contenteditable]',
        )
      )
        return
      const dir = ['w', 'd', 'ArrowRight'].includes(e.key)
        ? 1
        : ['s', 'a', 'ArrowLeft'].includes(e.key)
          ? -1
          : 0
      if (!dir) return
      e.preventDefault()
      window.scrollBy({
        top: dir * (e.repeat ? 32 : 150),
        behavior: e.repeat ? 'instant' : 'auto',
      })
    }
    const ro = new ResizeObserver(sync)
    ro.observe(document.querySelector('main')!)
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    window.addEventListener('keydown', key)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
      window.removeEventListener('keydown', key)
    }
  }, [])
  // Frame the landing before takeoff so camera motion does not cancel the flight.
  const cameraStep = p >= 5 && p < 10 ? 5 + 5 * smooth((p - 5) / 2.5) : p
  const closeUp = phone && p >= 1
  const shown = repeatStep !== null && Math.abs(p - 10) < 0.05 ? repeatStep : p
  const row = Math.max(0, Math.min(levels - 1, Math.floor(shown)))
  const track = mix(path[row][0], path[row + 1][0], smooth(shown - row))
  const camera = closeUp
    ? heightAt(shown) - 151
    : heightAt(cameraStep) - 580 + (215 * cameraStep) / levels
  const index = Math.max(0, Math.round(p / stepCount))
  return (
    <aside
      style={
        closeUp
          ? {
              height: 'min(29svh, 63vw)',
              background: 'linear-gradient(transparent,#19212c 14%,#161d26)',
            }
          : phone
            ? { minHeight: 'min(40svh, max(125px, 100svh - 344px))' }
            : undefined
      }
      className={p < 1 ? 'ascent baseScene' : 'ascent'}
      aria-label={zh ? '攀岩路线' : 'Climbing route'}
    >
      <div className="rockHint">
        <span>{zh ? '攀岩导航' : 'Climb to explore'}</span>{' '}
        {zh
          ? '点薄荷青岩点，左侧直达对应章节'
          : 'Select a hold to jump to its section'}
      </div>
      <svg
        className="mount"
        style={
          closeUp
            ? {
                width: '100%',
                marginLeft: '0%',
                transform: 'none',
                clipPath: 'none',
                maskImage:
                  'linear-gradient(transparent,black 13%,black 90%,transparent),linear-gradient(90deg,transparent,black 34%)',
                maskComposite: 'intersect',
              }
            : undefined
        }
        viewBox={
          closeUp
            ? [track - 252, camera, 440, 278].join(' ')
            : phone
              ? '18 115 460 681'
              : '0 ' + camera + ' 500 800'
        }
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {Object.entries({
            pants: ['#a1bfdb', '#425570'],
            vest: ['#ffffff', '#a1b5c7'],
            skin: ['#ffdbb7', '#c78b71'],
            chalk: ['#acf0dd', '#308575'],
            hair: ['#64728a', '#101824'],
            slate: ['#445366', '#18202a'],
            blue: ['#b7d2f0', '#506c90'],
            jade: ['#b5ffed', '#299989'],
            mint: ['#b0ddd3', '#467674'],
          }).map(([id, colors]) => (
            <linearGradient key={id} id={id} x2=".7" y2="1">
              <stop stopColor={colors[0]} />
              <stop offset="1" stopColor={colors[1]} />
            </linearGradient>
          ))}
          <g id="rock">
            <path
              d="M-18 3Q-15 -8 -7 -9L6 -11Q18 -10 19 0L10 10 -10 9Z"
              fill="#0b111b"
              transform="translate(3 6)"
              opacity=".57"
            />
            <path d="M-18 3Q-15 -8 -7 -9L6 -11Q18 -10 19 0L10 10 -10 9Z" />
            <path
              d="M-18 3L7 1 18 -2 10 10 -10 9Z"
              fill="#122335"
              opacity=".35"
            />
            <path
              d="M-14 -3L-6 -8 7 -10"
              stroke="white"
              opacity=".48"
              fill="none"
              strokeWidth="2"
            />
            <circle r="2" fill="#182638" />
          </g>
          <pattern
            id="pins"
            width="42"
            height="42"
            patternUnits="userSpaceOnUse"
          >
            <circle r="1.4" cx="10" cy="10" fill="#b0c1da" opacity=".16" />
          </pattern>
        </defs>
        <rect x="-100" y="-1200" width="780" height="2400" fill="url(#pins)" />
        {Array.from({ length: 9 }, (_, i) => (
          <g
            key={i}
            transform={'translate(0 ' + (925 - 265 * i) + ')'}
            opacity=".58"
          >
            <path
              d="M-100 0L125 -214 510 -265 285 -64Z"
              fill="url(#slate)"
              opacity=".65"
            />
            <path d="M285 -64 510 -265 570 50Z" fill="#475567" opacity=".38" />
            <path d="M-85 -265 125 -214 6 -46Z" fill="#48596a" opacity=".32" />
            <path
              d="M-80 10L125 -214 510 -265"
              fill="none"
              stroke="#667384"
              opacity=".22"
            />
          </g>
        ))}
        {assist && (
          <path
            d={beta}
            stroke="#83cfc6"
            opacity=".68"
            strokeWidth="1.6"
            strokeDasharray="2 7"
            strokeLinecap="round"
            fill="none"
            className="trace"
          />
        )}
        {path.map(
          ([, y], i) =>
            Math.abs(y - camera - 400) < 600 && (
              <g key={i}>
                {[-1, 1].map((side) =>
                  [false, true].map((foot) => {
                    const [a, b] = grasp(i, side, foot)
                    if (
                      i === 8 ||
                      i === 9 ||
                      (!foot &&
                        i % stepCount === 0 &&
                        (i === 10 ||
                          (i !== 35 && side === direction(i / stepCount))))
                    )
                      return null
                    const near =
                      Math.abs(i - p) < 1.1 ||
                      ((i === 7 || i === 10) && p >= 6 && p <= 10.5) ||
                      (i === 29 && p >= 28 && p <= 30)
                    if (!near && (foot || side !== (i % 2 ? 1 : -1)))
                      return null
                    return (
                      <use
                        key={side + String(foot)}
                        href="#rock"
                        fill={'url(#' + (foot ? 'mint' : 'blue') + ')'}
                        transform={
                          'translate(' +
                          a +
                          ' ' +
                          b +
                          ') rotate(' +
                          (((i * 23) % 60) - 30) +
                          ') scale(' +
                          (foot ? 0.56 : near ? 0.82 : 0.62) +
                          ')'
                        }
                        opacity={near ? 0.86 : 0.22}
                      />
                    )
                  }),
                )}
              </g>
            ),
        )}
        {Object.values(setup).map(([x, y]) => (
          <use
            key={y}
            href="#rock"
            fill="url(#blue)"
            transform={'translate(' + x + ' ' + y + ') scale(.87)'}
          />
        ))}
        <use
          href="#rock"
          fill="url(#blue)"
          transform="translate(141 -1) scale(.88)"
        />
        <use
          href="#rock"
          fill="url(#mint)"
          transform="translate(108 -75) scale(1.36 .92)"
        />
        {paddles.map(([x, y], j) => (
          <g key={j} transform={'translate(' + x + ' ' + y + ')'}>
            <use
              href="#rock"
              fill="url(#blue)"
              transform={
                j === 0
                  ? 'rotate(-32) scale(1.02 .66)'
                  : 'rotate(16) scale(.88 .68)'
              }
            />
          </g>
        ))}
        {stops.map((id, i) => {
          const left = centers[i] > 250
          const [x, y] = waypoint(i)
          const visible = closeUp
            ? y - camera > -24 && y - camera < 298
            : y - camera > 94 && y - camera < 728
          const tutorial = i === 2 && p < 1 && !tried
          const offset = (left ? -1 : 1) * (i === 2 ? 119 : 110)
          const lift = index === i ? -44 : i < index ? 53 : 0
          return (
            visible && (
              <a
                href={'#' + id}
                key={id}
                aria-label={names[i]}
                className={
                  'station' +
                  (tutorial ? ' tutorial' : '') +
                  (i === preview ? ' lit' : '')
                }
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') focus(i)
                }}
                onPointerLeave={() => focus(-1)}
                onFocus={() => focus(i)}
                onBlur={() => focus(-1)}
                data-stop={id}
                aria-current={index === i ? 'location' : undefined}
                onClick={() => {
                  focus(-1)
                  markTried(true)
                  play((n) => n + 1)
                }}
                style={{ transform: 'translate(' + x + 'px,' + y + 'px)' }}
              >
                <rect
                  x={closeUp ? -40 : left ? -190 : -40}
                  y={Math.min(-32, lift - 28)}
                  width={closeUp ? 80 : 230}
                  height={64 + Math.abs(lift)}
                  fill="transparent"
                />
                <path
                  d={grips[i]}
                  transform="translate(3 7)"
                  fill="#0e1b27"
                  opacity=".75"
                />
                <path
                  d={grips[i]}
                  fill="url(#jade)"
                  stroke="#adebdc"
                  strokeWidth=".9"
                />
                {i === 5 && (
                  <ellipse
                    cy="-5"
                    rx="10"
                    ry="6"
                    fill="#254552"
                    stroke="#82dccc"
                  />
                )}
                <circle cy="5" r="2.4" fill="#203b45" />
                <g
                  display={closeUp ? 'none' : undefined}
                  transform={`translate(${offset} ${lift})`}
                >
                  <text
                    y="5"
                    textAnchor="middle"
                    fontSize="18"
                    fontWeight="600"
                    style={{
                      paintOrder: 'stroke',
                      stroke: '#1c2735',
                      strokeWidth: 6,
                    }}
                  >
                    <tspan
                      fill={
                        index === i || preview === i || tutorial
                          ? '#88f7dd'
                          : '#e0edf6'
                      }
                    >
                      {names[i]} {index === i ? '' : '↗'}
                    </tspan>
                  </text>
                  <path
                    d="M-22 14H22"
                    stroke="#80ead0"
                    strokeWidth="2"
                    opacity={index === i || preview === i ? 1 : 0}
                  />
                </g>
              </a>
            )
          )
        })}
        {p < 1 && (
          <path
            d="M125 708 Q220 697 305 708 L325 722H95Z"
            fill="#7289a5"
            opacity={0.5 * (1 - p)}
          />
        )}
        {p < 0 &&
          [-1, 1].map((side) =>
            [true, false].map((foot) => (
              <use
                key={side + String(foot)}
                href="#rock"
                fill="url(#blue)"
                transform={
                  'translate(' + grasp(-1, side, foot) + ') scale(.84)'
                }
              />
            )),
          )}
        <Figure p={shown} replay={replay} />
      </svg>
      <div
        className="status"
        style={
          closeUp
            ? { bottom: 'auto', top: '20%', gap: 6, maxWidth: '33%' }
            : undefined
        }
      >
        {closeUp && (
          <a
            style={{
              background: 'transparent',
              color: '#c2f5ea',
              padding: 0,
              fontSize: 'clamp(13px,3.8vw,16px)',
              border: 0,
            }}
            href={'#' + stops[index]}
          >
            {names[index]}
          </a>
        )}
        {Math.abs(p - index * 5) < 0.05 &&
          index > 0 &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches && (
            <button
              style={
                phone
                  ? { minHeight: 32, textAlign: 'left', lineHeight: 1.3 }
                  : undefined
              }
              className="replay"
              onClick={replayMove}
            >
              ↻{' '}
              {zh
                ? '重播' +
                  [
                    '',
                    '折膝',
                    '双手飞跃',
                    '背旗',
                    '脚跟钩挂',
                    '单手转体',
                    '连续拍点',
                    '并手完攀',
                  ][index]
                : 'Replay ' + poseNames[index]}
            </button>
          )}
        <button
          style={phone ? { display: 'none' } : undefined}
          aria-pressed={assist}
          onClick={() => toggle(!assist)}
        >
          {zh ? '引导线' : 'Path'} {assist ? 'ON' : 'OFF'}
        </button>
        <a
          style={
            phone
              ? {
                  fontSize: 12,
                  minHeight: 34,
                  display: 'inline-flex',
                  alignItems: 'center',
                }
              : undefined
          }
          href={'#' + stops[(index + 1) % stops.length]}
        >
          {phone && closeUp ? '' : zh ? '前往 ' : 'Go to '}
          {names[(index + 1) % names.length]} {index === 7 ? '↑' : '↓'}
        </a>
      </div>
    </aside>
  )
}

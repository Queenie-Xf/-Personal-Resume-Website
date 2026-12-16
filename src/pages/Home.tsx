import { useLayoutEffect, useEffect, useRef, useState } from 'react'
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
const stops = [
  'base',
  'about',
  'chatdb',
  'trailmind',
  'experience',
  'skills',
  'education',
  'summit',
]
const centers = [212, 318, 232, 294, 174, 300, 204, 267]
const stepCount = 5
const levels = (stops.length - 1) * stepCount
const heightAt = (i: number) => 620 - 34 * i
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])
// Each row offers two possible stances. Named waypoints must be visited.
const rows = Array.from({ length: levels + 1 }, (_, i) => {
  if (i === 29) return [[278, heightAt(29)] as Point]
  if (i >= 6 && i <= 10) return [[i === 6 ? 275 : 232, heightAt(i)] as Point]
  const k = Math.floor(i / stepCount),
    u = (i % stepCount) / stepCount
  const x = centers[k] + ((centers[k + 1] ?? centers[k]) - centers[k]) * u
  return (u ? [x - 14 + 6 * Math.sin(i), x + 14 + 6 * Math.cos(i)] : [x]).map(
    (v) => [v, heightAt(i)] as Point,
  )
})
function plan(start: number, finish: number) {
  const end = rows[finish][0],
    first = rows[start][0]
  const open = [first],
    cost = new Map([[first, 0]]),
    parent = new Map<Point, Point>()
  function score(p: Point) {
    return cost.get(p)! + distance(p, end)
  }
  while (open.length) {
    open.sort((a, b) => score(a) - score(b))
    const p = open.shift()!
    if (p === end) {
      const result = [p]
      while (parent.has(result[0])) result.unshift(parent.get(result[0])!)
      return result
    }
    const row = (620 - p[1]) / 34 + 1
    for (const q of rows[row]) {
      const reach = distance(p, q)
      if (reach > (row === 30 ? 84 : 58)) continue
      const next = cost.get(p)! + reach + Math.max(0, reach - 43) * 2
      if (next < (cost.get(q) ?? Infinity)) {
        cost.set(q, next)
        parent.set(q, p)
        if (!open.includes(q)) open.push(q)
      }
    }
  }
  throw Error('No reachable stance')
}
const path = plan(0, levels)
const approach: Point = [180, 654]
const smooth = (t: number) => {
  const a = Math.max(0, Math.min(1, t))
  return a * a * (3 - 2 * a)
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
function grasp(row: number, side: number, foot: boolean): Point {
  if (row === 5 && foot) return side > 0 ? [381, 461] : [273, 514]
  if (row === 7) return [232 + side * (foot ? 30 : 33), foot ? 425 : 315]
  if (row === 10) return [232 + side * (foot ? 39 : 15), foot ? 345 : 185]
  if (row === 15 && foot && side < 0) return [275, 183]
  if (row === 20 && !foot && side === 1) return [209, -104]
  if (row === 20 && foot) return side < 0 ? [108, -80] : [207, 7]
  if (row === 35 && !foot) return side > 0 ? [309, -629] : [239, -639]
  if (row === 35 && foot) return side > 0 ? [321, -508] : [256, -518]
  if (row === 29) return [278 + side * (foot ? 33 : 27), foot ? -312 : -452]
  if (row === 30 && foot && side === 1) return [247, heightAt(row) + 56]

  if (
    row >= 0 &&
    row % stepCount === 0 &&
    !foot &&
    side === direction(row / stepCount)
  )
    return waypoint(row / stepCount)
  const [x, y] = row < 0 ? approach : path[row]
  return [
    x +
      side *
        (foot ? 36 + 10 * Math.sin(row * 1.3) : 32 + 9 * Math.cos(row * 1.6)),
    y + (foot ? 62 : -78) + side * 12 * Math.cos(row * 1.25),
  ]
}
const direction = (i: number) => (centers[i] > 250 ? 1 : -1)
const waypoint = (i: number): Point => [
  centers[i] + (i === 2 ? 0 : direction(i) * 53),
  heightAt(i * stepCount) - 95,
]
const grips = [
  'M-23 3Q-14-16 5-13Q25-10 22 5L8 13L-17 11Z',
  'M-10 21Q-19 12-8-12Q2-29 14-17L8 9Q4 24-10 21Z',
  'M-34 1Q-32-15-16-10Q0-5 21-13Q38-15 33 4L19 12H-23Z',
  'M-26-2Q-5-23 20-12L26-4Q4-5-3 15L-16 12Z',
  'M-17-13L3-20L18-5L8 13L-15 16L-21 6Z',
  'M-19 7Q-24-18 3-20Q25-19 19 5Q13 18-6 15Z',
  'M-32 6L19-16Q34-18 30-5L-9 14Q-28 22-32 6Z',
  'M-39-4Q-33-22-11-14Q0-9 14-17Q39-22 38-2L26 12Q0 22-28 11Z',
]
const poseNames = [
  'Chalk up',
  'Drop knee',
  'Double dyno',
  'Back flag',
  'Heel hook',
  'One-arm turn',
  'Double paddle',
  'Finish match',
]
const setup: Record<number, Point> = {
  1: [357, 418],
  3: [334, 76],
  4: [149, -95],
}
const paddles: Point[] = [
  [226, -472],
  [202, -487],
]
// Trace the contact sequence, including the launch edge and redirects.
const linePoints = [
  waypoint(0),
  setup[1],
  waypoint(1),
  [232, 315],
  waypoint(2),
  setup[3],
  waypoint(3),
  setup[4],
  waypoint(4),
  waypoint(5),
  grasp(29, 1, false),
  ...paddles,
  waypoint(6),
  waypoint(7),
]
const beta = linePoints
  .map(([x, y], i) => {
    if (!i) return 'M' + x + ' ' + y
    const [a, b] = linePoints[i - 1]
    const mid = (y + b) / 2
    return 'C' + [a, mid, x, mid, x, y].join(' ')
  })
  .join(' ')
// Orthographic, depth-tested renderer. Local coordinates use +z toward the viewer.
type Vec = [number, number, number]
type Bone = {
  a: Vec
  b: Vec
  c: Vec
  foot: boolean
  side: number
  shoe: number
}
function Avatar({
  bones,
  lean,
  yaw,
  pelvis,
  look,
  sway,
}: {
  bones: Bone[]
  lean: number
  yaw: number
  pelvis: number
  look: number
  sway: number
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const buffers = useRef<{
    depth: Float32Array
    material: Uint32Array
    pixels: ImageData
  } | null>(null)
  useLayoutEffect(() => {
    const surface = canvas.current!,
      ctx = surface.getContext('2d')!
    const size = 512,
      scale = 2
    const { sin, cos, sqrt, max, min, floor } = Math
    const {
      depth: z,
      material: rgb,
      pixels,
    } = buffers.current ??
    (buffers.current = {
      depth: new Float32Array(size * size),
      material: new Uint32Array(size * size),
      pixels: ctx.createImageData(size, size),
    })
    z.fill(-999)
    const tilt = (lean * Math.PI) / 180
    function local(dx: number, dy: number, dz: number, angle = yaw): Vec {
      const h = dx * cos(angle) + dz * sin(angle)
      return [
        h * cos(tilt) - dy * sin(tilt),
        dy * cos(tilt) + h * sin(tilt),
        31 + dz * cos(angle) - dx * sin(angle),
      ]
    }
    function segment(a: Vec, b: Vec, ra: number, rb: number, color: number) {
      const x = 256 + a[0] * scale,
        y = 256 + a[1] * scale,
        dx = (b[0] - a[0]) * scale,
        dy = (b[1] - a[1]) * scale,
        dz = (b[2] - a[2]) * scale
      const len = dx * dx + dy * dy
      const r = max(ra, rb) * scale + 1
      const x0 = max(1, floor(min(x, x + dx) - r)),
        x1 = min(size - 2, max(x, x + dx) + r)
      const y0 = max(1, floor(min(y, y + dy) - r)),
        y1 = min(size - 2, max(y, y + dy) + r)
      for (let iy = y0; iy <= y1; iy++)
        for (let ix = x0; ix <= x1; ix++) {
          const u = ix - x,
            v = iy - y
          const t = len ? min(1, max(0, (u * dx + v * dy) / len)) : 0
          const radius = scale * mix(ra, rb, t)
          const d = radius * radius - (u - t * dx) ** 2 - (v - t * dy) ** 2
          if (d < 0) continue
          const h = a[2] * scale + t * dz + sqrt(d),
            offset = iy * size + ix
          if (h > z[offset]) {
            z[offset] = h
            rgb[offset] = color
          }
        }
    }
    function ball(v: Vec, r: number, c: number) {
      segment(v, v, r, r, c)
    }
    const pants = 0x617895,
      skin = 0xeeb396,
      hair = 0x252a38,
      top = 0xdee8ed,
      ink = 0x202a39,
      mint = 0x78dbc9
    for (const { a, b, c, foot, side, shoe } of bones) {
      if (foot) {
        segment(a, b, 11.2, 8.1, pants)
        ball(b, 8.4, pants)
        segment(b, c, 8, 5.4, 0x526982)
        const toe: Vec = [
          c[0] + side * 11 * cos(shoe),
          c[1] + 3 + side * 11 * sin(shoe),
          c[2] + 1,
        ]
        segment(c, toe, 7, 5.3, ink)
        segment(
          [c[0], c[1] + 5, c[2] + 3],
          [toe[0], toe[1] + 3, toe[2] + 2],
          2.4,
          2,
          mint,
        )
        ball([c[0], c[1] - 4, c[2] + 5], 2.7, 0xa4b8ce)
      } else {
        segment(a, b, 7.3, 5.5, skin)
        ball(b, 5.7, skin)
        segment(b, c, 5.6, 3.9, skin)
        segment(c, [c[0] + side, c[1] - 5, c[2] - 1], 5, 4.5, 0xf4c7ad)
      }
    }
    segment(local(-9, 0, 0, pelvis), local(9, 0, 0, pelvis), 12, 12, pants)
    segment(local(0, -4, 0), local(0, -35, 0), 13.5, 15.8, skin)
    segment(local(-15, -46, 0), local(15, -46, 0), 8, 8, skin)
    segment(local(0, -15, 0), local(0, -39, 0), 14.8, 17.5, top)
    segment(local(-11, -42, 0), local(11, -42, 0), 11, 11, top)
    segment(local(0, -13, 0), local(0, -12, 0), 14.9, 15, 0x9eafc2)
    for (const side of [-1, 1]) {
      segment(
        local(side * 11, -48, 8),
        local(-side * 7, -30, 15),
        2.3,
        1.9,
        0x9cb6bc,
      )
      segment(
        local(side * 6, -5, 9, pelvis),
        local(side * 12, -5, 8, pelvis),
        2.5,
        2,
        ink,
      )
    }
    segment(local(0, -5, 15, pelvis), local(0, 6, 17, pelvis), 9, 7, 0x42a59e)
    segment(local(-7, -7, 19, pelvis), local(7, -7, 19, pelvis), 3, 3, mint)
    segment(local(0, -48, 0), local(0, -63, 0), 6, 7, skin)
    const angle = yaw + look
    ball(local(0, -68, -2, angle), 14.7, skin)
    ball(local(0, -73, 3, angle), 16.1, hair)
    ball(local(0, -67, -16, angle), 2.6, skin)
    for (const side of [-1, 1]) {
      ball(local(side * 14, -67, -1, angle), 3.5, skin)
      segment(
        local(side * 4, -69, -16, angle),
        local(side * 7, -69, -15, angle),
        1.1,
        1.1,
        ink,
      )
    }
    const tie = local(-5, -79, 17, angle)
    const mid = local(-18 + sway, -72, 26, angle)
    const tip = local(-27 + 2 * sway, -41, 27, angle)
    segment(tie, mid, 5, 8, hair)
    segment(mid, tip, 8, 2, hair)
    ball(tie, 5.4, mint)
    const pixels8 = pixels.data
    pixels8.fill(0)
    for (let i = size; i < z.length - size; i++) {
      if (z[i] === -999) continue
      const gx = max(-5, min(5, (z[i + 1] - z[i - 1]) * 0.5)),
        gy = max(-5, min(5, (z[i + size] - z[i - size]) * 0.5))
      const light = (0.42 * gx + 0.63 * gy + 0.67) / sqrt(1 + gx * gx + gy * gy)
      const diffuse = 0.57 + 0.48 * max(0, light)
      const rim = max(0, (-gx - gy) * 0.08) * 36 + max(0, light - 0.88) * 122
      const color = rgb[i],
        j = i * 4
      pixels8[j] = (color >> 16) * diffuse + rim
      pixels8[j + 1] = ((color >> 8) & 255) * diffuse + rim + 3
      pixels8[j + 2] = (color & 255) * diffuse + rim + 7
      pixels8[j + 3] = 255
    }
    ctx.putImageData(pixels, 0, 0)
  })
  return (
    <canvas
      ref={canvas}
      width="512"
      height="512"
      style={{ display: 'block', width: 256, height: 256 }}
    />
  )
}

function Figure({ p, replay }: { p: number; replay: number }) {
  const station = Math.round(p / stepCount)
  const settled = Math.abs(station * stepCount - p) < 0.035
  const [elapsed, clock] = useState(0)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (!settled || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    clock(0)
    const start = performance.now()
    let id = 0,
      prior = -40
    function update(now: number) {
      const ms = now - start
      if (ms - prior >= 30) {
        clock(ms / 1000)
        prior = ms
      }
      if (station === 0 || ms < 3500) id = requestAnimationFrame(update)
    }
    id = requestAnimationFrame(update)
    return () => cancelAnimationFrame(id)
  }, [settled, station, replay])
  const beat = reduced
    ? 3.4
    : settled
      ? elapsed
      : p > station * stepCount
        ? 3.5
        : 0
  const phase = beat % 7
  const envelope = (t: number, a: number, b: number, c: number, d: number) =>
    smooth((t - a) / (b - a)) * (1 - smooth((t - c) / (d - c)))
  const home = 1 - smooth(p / 0.95)
  const shake = home * envelope(phase, 0.4, 1.1, 2.3, 3)
  const clap = home * envelope(phase, 2.85, 3.6, 4.55, 5.2)
  const powder = phase - 4.05
  const breathe = home * Math.sin((phase * Math.PI * 4) / 7)
  const dir = direction(station)
  const weight = 1 - smooth(Math.abs(p - station * stepCount) / 1.15)
  const ready = home * envelope(phase, 0, 0.28, 1.75, 2.2)
  const bounce = ready * (0.5 - 0.5 * Math.cos(phase * 8))
  const foldIn = smooth((beat - 0.23) / 0.82)
  const turn = station === 1 ? weight * foldIn : 0
  const flag = station === 3 ? weight * smooth((beat - 0.14) / 0.93) : 0
  const hook = station === 4 ? weight * smooth((beat - 0.1) / 0.85) : 0
  const pull = station === 4 ? weight * smooth((beat - 0.99) / 0.63) : 0
  const finish = smooth((beat - (station === 4 ? 1.64 : 1.12)) / 0.64)
  // Pair of brief, successive redirects before the far catch.
  const paddle = station === 6 && p >= 29 && p <= 30.035
  const u = paddle ? beat : 0
  const loadP = envelope(u, 0.05, 0.45, 0.5, 0.82)
  const flyP = envelope(u, 0.62, 0.82, 1.73, 2.34)
  const shift = 1 - smooth((u - 0.42) / 1.21)
  const top = station === 7 ? smooth(p - 34) : 0
  const stand = smooth((beat - 0.32) / 0.72)
  const match = smooth((beat - 1.23) / 0.65)
  const absorb = envelope(beat, 0.94, 1.2, 1.26, 1.68)
  // The gripping hand stays in world space. Project shoulders and hips
  // separately around a vertical axis; the pelvis follows the shoulders.
  const lock = station === 5 ? weight * envelope(beat, 0, 0.62, 2.58, 3.28) : 0
  const yaw = station === 5 ? 2 * Math.PI * smooth((beat - 0.55) / 1.94) : 0
  const pelvis = station === 5 ? 2 * Math.PI * smooth((beat - 0.72) / 1.88) : 0

  const depth = Math.sin(yaw)
  const anchor = waypoint(station)

  // Start holds, leg drive, ballistic flight, matched catch and foot recovery.
  const jumping = p >= 7 && p <= 10
  const jump = (p - 7) / 3
  const drive = smooth((jump - 0.24) / 0.15)
  const air = Math.max(0, Math.min(1, (jump - 0.39) / 0.22))
  const load = envelope(jump, 0.61, 0.73, 0.74, 0.96)
  const kick = Math.sin(Math.PI * smooth((jump - 0.58) / 0.42))
  const rise =
    382 +
    22 * smooth(jump / 0.23) -
    67 * drive -
    45 * (2 * air - air * air) +
    15 * load -
    12 * smooth((jump - 0.76) / 0.24)
  const k = Math.min(levels - 1, Math.floor(p)),
    f = p - k
  const [ax, ay] = k < 0 ? approach : path[k],
    [bx, by] = path[k + 1]
  const x = paddle
    ? 204 + 74 * shift - 24 * envelope(u, 1.05, 1.56, 1.66, 2.42)
    : jumping
      ? 232 + kick * 19
      : mix(
          mix(ax, bx, smooth(f)) +
            turn * dir * 15 -
            flag * dir * 24 +
            -pull * 25 +
            4 * breathe +
            top * (22 * stand + 10 * match),
          anchor[0] - 15 * Math.cos(yaw) + 8 * Math.sin(pelvis),
          lock,
        )
  const y = paddle
    ? heightAt(30) +
      34 * shift +
      16 * loadP +
      6 * flyP +
      13 * envelope(u, 1.72, 1.93, 2.03, 2.45)
    : jumping
      ? rise
      : mix(
          mix(ay, by, smooth(f)) +
            4 * Math.sin(f * Math.PI * 2) +
            turn * 7 -
            pull * 13 +
            bounce * 10 +
            top * (11 + 15 * (1 - stand) + 8 * absorb - 6 * match) -
            4 * breathe,
          anchor[1] + 78 + 3 * Math.cos(yaw),
          lock,
        )
  const lean =
    (6 * Math.cos(p * 1.3) +
      turn * dir * 17 +
      flag * dir * 20 -
      pull * 16 -
      flyP * 10) *
      (1 - lock) +
    depth * 6
  const shoulderAngle = yaw + turn * 0.87 + flag * 0.58 - pull * 0.48
  const hipAngle = pelvis + turn * 1.06 + flag * 0.39 - pull * 0.69
  function limb(side: number, foot: boolean): Bone {
    const lead = side > 0 === bx > ax
    const t = smooth(
      (f - (foot ? (lead ? 0.2 : 0.53) : lead ? 0 : 0.34)) / 0.45,
    )
    const a = grasp(k, side, foot),
      b = grasp(k + 1, side, foot)
    let ex = mix(a[0], b[0], t) + side * 9 * Math.sin(t * Math.PI)
    let ey = mix(a[1], b[1], t) - 10 * Math.sin(t * Math.PI)
    const reach = (u: number, v: number, w: number) => {
      ex = mix(ex, u, w)
      ey = mix(ey, v, w)
    }
    if (jumping) {
      const start = grasp(7, side, foot),
        end = grasp(10, side, foot)
      if (!foot) {
        const release = smooth((jump - 0.345) / 0.265)
        ex = mix(start[0], end[0], release)
        ey = mix(start[1], end[1], release)
      } else {
        const off = smooth((jump - 0.39) / 0.2)
        const recover = smooth((jump - (side < 0 ? 0.76 : 0.84)) / 0.16)
        ex = mix(mix(start[0], x + side * 26 + kick * 26, off), end[0], recover)
        ey = mix(
          mix(start[1], y + 86 - kick * (side > 0 ? 41 : 18), off),
          end[1],
          recover,
        )
      }
    }
    if (paddle) {
      const end = grasp(30, side, foot)
      const start = grasp(29, side, foot)
      if (foot) {
        ex = mix(start[0], end[0], smooth((u - 1.61) / 0.82))
        ey = mix(start[1], end[1], smooth((u - 1.61) / 0.82))
        reach(x + side * 32 + 36, y + (side > 0 ? 63 : 38), flyP)
      } else {
        // Alternate palms. Release the first rail as the second takes load.
        const first = side < 0
        const tap = paddles[first ? 0 : 1]
        const hit = first ? 0.79 : 1.11
        const touch = smooth((u - (first ? 0.42 : 0.7)) / (first ? 0.37 : 0.41))
        const leave = smooth((u - hit - 0.085) / (first ? 0.53 : 0.63))
        ex = mix(mix(start[0], tap[0], touch), end[0], leave)
        ey =
          mix(mix(start[1], tap[1], touch), end[1], leave) -
          10 * Math.sin(Math.PI * leave)
      }
    }
    if (top && !foot) {
      const r = side > 0 ? smooth((beat - 0.46) / 0.58) : match
      const source = grasp(35, side, false)
      reach(
        mix(source[0], 320 + side * 14, r),
        mix(source[1], -665, r) - 9 * Math.sin(Math.PI * r),
        top,
      )
    }
    if (!foot && side === dir && setup[station] && p <= station * 5) {
      const source = setup[station]
      const w = smooth((p - station * 5 + 1.35) / 0.75) * (1 - finish)
      reach(source[0], source[1], w)
    }
    if (!foot) {
      reach(x + side * (33 + 10 * bounce), y + 14 - 34 * bounce, home)
      if (side === 1)
        reach(
          x + 51 + 11 * Math.sin(phase * 23),
          y + 10 + 6 * Math.cos(phase * 23),
          shake,
        )
      reach(
        x +
          side *
            (5 +
              20 * (1 - smooth((phase - 3.75) / 0.3)) +
              10 * smooth((phase - 4.1) / 0.35)),
        y - 108,
        clap,
      )
      if (side !== dir) {
        reach(x - 49 * Math.cos(yaw) - 26 * depth, y + 3 - 15 * depth, lock)
      }
    } else {
      if (side === dir) reach(186, 149 - 22 * Math.sin(flag * Math.PI), flag)

      reach(
        x +
          side * 24 * Math.cos(pelvis) +
          (side === dir ? 31 : -24) * Math.sin(pelvis),
        y + (side === dir ? 68 : 47) + side * 7 * Math.sin(pelvis),
        lock,
      )
      if (station === 4 && side === -1) {
        const w = weight * (1 - hook)
        reach(
          141 + 9 * Math.sin(hook * Math.PI),
          -1 - 31 * Math.sin(hook * Math.PI),
          w,
        )
      }
      reach(212 + side * 21, 698, home)
    }
    const sx =
      x +
      side * (foot ? 10 * Math.cos(hipAngle) : 16 * Math.cos(shoulderAngle)) +
      (foot ? 0 : lean)
    const sy = y - (foot ? 0 : 48)
    const dx = ex - sx,
      dy = ey - sy,
      d = Math.max(1, Math.hypot(dx, dy))
    const curve =
      Math.sqrt(Math.max(0, (foot ? 48 : 39) ** 2 - (d * d) / 4)) *
      side *
      (foot ? -1 : 1) *
      Math.cos(foot ? pelvis : yaw)
    // Foothold stays fixed while the outside edge pivots and the knee turns in.
    const fold = foot && side === 1 ? turn : 0
    const heelBend = foot && side === -1 ? hook : 0
    const jx = mix(
      mix((sx + ex) / 2 - (dy / d) * curve, x + 16, fold),
      x - 34,
      heelBend,
    )
    const jy = mix(
      mix((sy + ey) / 2 + (dx / d) * curve, y + 45, fold),
      y - 36,
      heelBend,
    )
    const z =
      31 -
      side * (foot ? 10 * Math.sin(hipAngle) : 16 * Math.sin(shoulderAngle))
    const endZ = foot
      ? 10 +
        flag * (side > 0 ? 18 : 0) +
        lock * (23 + side * 20 * Math.sin(pelvis))
      : 10 + (side === dir ? 0 : lock * (23 + 19 * Math.sin(yaw)))
    const middleZ =
      (z + endZ) / 2 +
      (foot ? 16 : 7) +
      (foot && side === 1 ? flag * 24 : 0) +
      side * 16 * Math.sin(foot ? hipAngle : shoulderAngle)
    return {
      side,
      foot,
      a: [sx - x, sy - y, z],
      b: [jx - x, jy - y, middleZ],
      c: [ex - x, ey - y, endZ],
      shoe:
        ((side * 12 - fold * 65 + (side === -1 ? hook * 67 : 0)) * Math.PI) /
        180,
    }
  }
  return (
    <g
      className="figure"
      data-beat={beat.toFixed(2)}
      data-pose={poseNames[station]}
      data-yaw={Math.round((yaw * 180) / Math.PI)}
      data-step={p.toFixed(2)}
    >
      {home > 0 && powder > 0 && powder < 1.5 && (
        <g className="powder" opacity={home * (1 - powder / 1.5)}>
          {Array.from({ length: 36 }, (_, i) => (
            <circle
              key={i}
              cx={x + Math.sin(i * 42) * powder * (28 + i)}
              cy={y - 108 - powder * (23 + i * 1.6) + 18 * powder * powder}
              r={1.4 + (i % 4) * 0.8}
              fill="#f1f7ff"
              opacity=".8"
            />
          ))}
        </g>
      )}
      <foreignObject x={x - 128} y={y - 128} width="256" height="256">
        <Avatar
          bones={[
            limb(-1, true),
            limb(1, true),
            limb(-1, false),
            limb(1, false),
          ]}
          yaw={shoulderAngle}
          pelvis={hipAngle}
          lean={lean}
          look={home * 0.55 * Math.sin(phase * 1.3)}
          sway={4 * Math.sin(phase * 3 + p)}
        />
      </foreignObject>
    </g>
  )
}
function Ascent({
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
            <text x={j === 0 ? 24 : -29} y="3" fontSize="13" fill="#bbd2eb">
              {j + 1}
            </text>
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
              stroke="#86e6d8"
              strokeDasharray="4 3"
            />
            <circle
              cx={v * 30}
              cy={130 - heights[v * 10] / 5}
              r="4"
              fill="#86e6d8"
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

  const [preview, focus] = useState(-1)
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
      <Ascent zh={zh} preview={preview} focus={focus} />
      <header id="base">
        <div className="row">
          <small>
            <i /> XIANG FANG　/　PORTFOLIO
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
        <a
          className="firstMove"
          href={preview === 1 ? '#about' : '#chatdb'}
          onPointerEnter={() => focus(2)}
          onPointerLeave={() => focus(-1)}
          onClick={() => focus(-1)}
        >
          <span className="holdIcon" aria-hidden="true" />
          <span>
            <b>
              {preview === 1
                ? zh
                  ? '关于我'
                  : 'About me'
                : zh
                  ? '试试点击右侧的 ChatDB 岩点'
                  : 'Try the ChatDB hold on the right'}
            </b>
            <small>
              {preview === 1
                ? zh
                  ? '我的 AI 与数据科学背景'
                  : 'My background in applied AI'
                : preview === 2
                  ? zh
                    ? 'ChatDB · 用自然语言查询酒店价格'
                    : 'ChatDB · Query hotel prices in natural language'
                  : zh
                    ? '点岩点直达项目，也可以向下滚动'
                    : 'Jump straight to a project or scroll to explore'}
            </small>
          </span>
          <span aria-hidden="true">→</span>
        </a>
        <nav>
          {labels.map((label, i) => (
            <a
              href={'#' + ids[i]}
              onPointerEnter={() => focus([1, 2, 4, 5, 6][i])}
              onPointerLeave={() => focus(-1)}
              className={preview === [1, 2, 4, 5, 6][i] ? 'match' : ''}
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
          <section id={ids[i]} key={i} tabIndex={-1}>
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
                <article tabIndex={-1} id={j ? 'trailmind' : 'chatdb'} key={j}>
                  <small>
                    {j
                      ? '02　/　RAG · RECOMMENDATION'
                      : '01　/　NATURAL LANGUAGE → SQL'}
                  </small>
                  <h4>
                    <button
                      className="projectToggle"
                      onPointerEnter={() => focus(j + 2)}
                      onPointerLeave={() => focus(-1)}
                      aria-haspopup="dialog"
                      aria-controls={'work-' + j}
                      onClick={() => {
                        const modal = document.getElementById(
                          'work-' + j,
                        ) as HTMLDialogElement
                        modal.showModal()
                        modal.scrollTop = 0
                      }}
                    >
                      {j ? 'TrailMind' : 'ChatDB'}
                      <span>
                        {zh ? '查看项目' : 'View project'}
                        <ArrowUpRight size={19} />
                      </span>
                    </button>
                  </h4>
                  <dialog
                    className="projectModal"
                    id={'work-' + j}
                    aria-labelledby={'project-title-' + j}
                    onClick={(e) => {
                      if (e.target === e.currentTarget) e.currentTarget.close()
                    }}
                  >
                    <div className="projectBody">
                      <div className="modalHead">
                        <h4 id={'project-title-' + j}>
                          {j ? 'TrailMind' : 'ChatDB'}
                        </h4>
                        <button
                          aria-label={zh ? '关闭' : 'Close'}
                          onClick={(e) =>
                            e.currentTarget.closest('dialog')?.close()
                          }
                        >
                          <X />
                        </button>
                      </div>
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
                          <a href={contact.githubUrl + '/query-chatDB'}>
                            GitHub ↗
                          </a>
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
                    </div>
                  </dialog>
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
        <footer id="summit">
          <h2>{zh ? '保持联系' : 'Get in touch'}</h2>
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

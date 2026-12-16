type Point = [number, number]
export const stops = [
  'base',
  'about',
  'chatdb',
  'trailmind',
  'experience',
  'skills',
  'education',
  'summit',
]
export const centers = [212, 318, 232, 294, 174, 300, 204, 267]
export const stepCount = 5
export const levels = (stops.length - 1) * stepCount
export const heightAt = (i: number) => 620 - 34 * i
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
export const path = plan(0, levels)
export const approach: Point = [180, 654]
export const smooth = (t: number) => {
  const a = Math.max(0, Math.min(1, t))
  return a * a * (3 - 2 * a)
}
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export function grasp(row: number, side: number, foot: boolean): Point {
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
export const direction = (i: number) => (centers[i] > 250 ? 1 : -1)
export const waypoint = (i: number): Point => [
  centers[i] + (i === 2 ? 0 : direction(i) * 53),
  heightAt(i * stepCount) - 95,
]
export const grips = [
  'M-23 3Q-14-16 5-13Q25-10 22 5L8 13L-17 11Z',
  'M-10 21Q-19 12-8-12Q2-29 14-17L8 9Q4 24-10 21Z',
  'M-34 1Q-32-15-16-10Q0-5 21-13Q38-15 33 4L19 12H-23Z',
  'M-26-2Q-5-23 20-12L26-4Q4-5-3 15L-16 12Z',
  'M-17-13L3-20L18-5L8 13L-15 16L-21 6Z',
  'M-19 7Q-24-18 3-20Q25-19 19 5Q13 18-6 15Z',
  'M-32 6L19-16Q34-18 30-5L-9 14Q-28 22-32 6Z',
  'M-39-4Q-33-22-11-14Q0-9 14-17Q39-22 38-2L26 12Q0 22-28 11Z',
]
export const poseNames = [
  'Chalk up',
  'Drop knee',
  'Double dyno',
  'Back flag',
  'Heel hook',
  'One-arm turn',
  'Double paddle',
  'Finish match',
]
export const setup: Record<number, Point> = {
  1: [357, 418],
  3: [334, 76],
  4: [149, -95],
}
export const paddles: Point[] = [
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
export const beta = linePoints
  .map(([x, y], i) => {
    if (!i) return 'M' + x + ' ' + y
    const [a, b] = linePoints[i - 1]
    const mid = (y + b) / 2
    return 'C' + [a, mid, x, mid, x, y].join(' ')
  })
  .join(' ')
// Orthographic, depth-tested renderer. Local coordinates use +z toward the viewer.

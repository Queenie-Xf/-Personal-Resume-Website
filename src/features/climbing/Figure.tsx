import { useEffect, useState } from 'react'
import { Avatar, type Bone } from './Avatar'
import {
  stepCount,
  levels,
  heightAt,
  path,
  approach,
  smooth,
  mix,
  grasp,
  direction,
  waypoint,
  poseNames,
  setup,
  paddles,
} from './route'
export function Figure({ p, replay }: { p: number; replay: number }) {
  const station = Math.round(p / stepCount)
  const settled = Math.abs(station * stepCount - p) < 0.035
  const [elapsed, clock] = useState(0)
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
  useEffect(() => {
    if (!settled || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return
    const start = performance.now()
    let id = 0,
      prior = -40
    function update(now: number) {
      const ms = Math.max(0, now - start)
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

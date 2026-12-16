import { useLayoutEffect, useRef } from 'react'
import { mix } from './route'
type Vec = [number, number, number]
export type Bone = {
  a: Vec
  b: Vec
  c: Vec
  foot: boolean
  side: number
  shoe: number
}
export function Avatar({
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

import React, { type CSSProperties as CSS, type ReactNode } from 'react'
import {
  AbsoluteFill,
  Easing,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion'
import { MousePointer2 } from 'lucide-react'
export const ink = '#0c302d',
  green = '#00836e',
  mint = '#83f1c5',
  muted = '#526e6b',
  purple = '#8371de'
export const pos = (left: number, top: number, width?: number, height?: number): CSS => ({
  position: 'absolute',
  left,
  top,
  width,
  height,
})
export const row: CSS = { display: 'flex', alignItems: 'center', gap: 18 }
export const center: CSS = { ...row, justifyContent: 'center' }
export const shadow = '0 24px 55px -22px #073d3940, 0 4px 12px #073d390a'
export const card: CSS = {
  background: 'white',
  boxShadow: shadow,
  border: '2px solid #deeae6',
  borderRadius: 32,
}
const ease = Easing.bezier(0.2, 0.76, 0.19, 1)
export const ramp = (f: number, a: number, b: number, start = 0, end = 1, easing = ease) =>
  interpolate(f, [a, b], [start, end], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing,
  })
export const lin = (f: number, a: number, b: number, start = 0, end = 1) =>
  ramp(f, a, b, start, end, Easing.linear)
export const move = (x = 0, y = 0, z = 1) =>
  'translate3d(' + x + 'px,' + y + 'px,0) scale(' + z + ')'
export const rise = (f: number, d = 0, dist = 45): CSS => ({
  transform: move(0, ramp(f, d, d + 19, dist, 0)),
  opacity: lin(f, d, d + 9),
})
export const pop = (f: number, d = 0) =>
  spring({
    frame: Math.max(0, f - d),
    fps: 30,
    config: { damping: 17, stiffness: 176, mass: 0.85 },
  })
export function Logo({ dark = false, size = 40 }: { dark?: boolean; size?: number }) {
  return (
    <div
      style={{
        ...center,
        gap: size * 0.35,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: '-.063em',
        color: dark ? 'white' : ink,
      }}
    >
      <Img
        style={{ width: size * 1.4, filter: dark ? 'none' : 'brightness(.78) saturate(1.5)' }}
        src={staticFile('brand/logo.svg')}
      />
      GrowthFlow
    </div>
  )
}
export function Waves({ dark = false }: { dark?: boolean }) {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig()
  const t = Math.sin((f / fps) * 0.95)
  return (
    <AbsoluteFill
      style={{
        background: dark
          ? 'radial-gradient(ellipse at 74% 68%, #126759 0%, #073e38 46%, #042723 95%)'
          : 'radial-gradient(ellipse at 88% 90%, #b4ecd9, transparent 58%),linear-gradient(155deg,#f8fbfa 17%,#e2f6ee 83%)',
      }}
    >
      <svg width={1080} height={1350} style={{ position: 'absolute', opacity: dark ? 0.36 : 0.23 }}>
        {Array.from({ length: 30 }, (_, i) => (
          <path
            key={i}
            d={`M-150 ${650 + i * 11 + t * 45} C280 ${1580 - i * 8 + t * 60} 635 ${540 + i * 28} 1250 ${740 + i * 7 - t * 32}`}
            fill="none"
            stroke={dark ? '#70ebbe' : '#44b098'}
            strokeWidth="1.4"
          />
        ))}
      </svg>
    </AbsoluteFill>
  )
}
export function Header({ one, two, demo = false }: { one: string; two: string; demo?: boolean }) {
  const f = useCurrentFrame()
  return (
    <>
      <div style={{ ...pos(72, 70, 936), ...row, justifyContent: 'space-between' }}>
        <Logo size={34} />
        {demo && (
          <div
            style={{
              ...row,
              gap: 10,
              border: '2px solid #bfded3',
              borderRadius: 50,
              padding: '9px 18px',
              color: '#31645a',
              fontSize: 23,
              letterSpacing: '-.02em',
            }}
          >
            <div style={{ width: 12, height: 12, background: green, borderRadius: 20 }} />
            Demo Simulation
          </div>
        )}
      </div>
      <div
        style={{
          ...pos(66, 164, 948),
          fontSize: one.length > 18 ? 81 : 91,
          fontWeight: 700,
          lineHeight: 1.04,
          letterSpacing: '-.066em',
          textAlign: 'center',
        }}
      >
        <div style={rise(f, 0, 28)}>{one}</div>
        <div style={{ ...rise(f, 3, 35), color: green }}>{two}</div>
      </div>
    </>
  )
}
export function Screen({ file = 'dashboard', style }: { file?: string; style: CSS }) {
  return (
    <div
      style={{
        ...pos(76, 492, 928),
        padding: 9,
        background: '#ffffff96',
        borderRadius: 29,
        boxShadow: '0 44px 70px -14px #00272055,0 3px 8px #003e3014',
        ...style,
      }}
    >
      <Img
        src={staticFile('screens/' + file + '.png')}
        style={{ width: '100%', display: 'block', borderRadius: 21 }}
      />
    </div>
  )
}
export function Face({ size = 80, index = 8 }: { size?: number; index?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '100%',
        overflow: 'hidden',
        position: 'relative',
        flexShrink: 0,
      }}
    >
      <Img
        src={staticFile('brand/avatars.jpg')}
        style={pos(-size * (index % 3), -size * Math.floor(index / 3), size * 3, size * 3)}
      />
    </div>
  )
}
export function Cursor({
  x,
  y,
  clicks = [],
  opacity = 1,
}: {
  x: number
  y: number
  clicks?: number[]
  opacity?: number
}) {
  const f = useCurrentFrame(),
    age = Math.min(...clicks.map((n) => f - n).filter((n) => n >= 0))
  const hit = age < 15 ? age : 15
  return (
    <div
      style={{
        ...pos(x - 10, y - 8),
        opacity,
        transformOrigin: '10px 8px',
        transform: 'scale(' + (1 - 0.22 * Math.sin(Math.min(1, hit / 8) * Math.PI)) + ')',
      }}
    >
      <div
        style={{
          ...pos(-40, -42, 100, 100),
          border: '5px solid #00be98',
          borderRadius: '50%',
          opacity: 1 - hit / 15,
          transform: 'scale(' + hit / 10 + ')',
        }}
      />
      <MousePointer2
        color="white"
        fill="#073e36"
        size={76}
        strokeWidth={1.6}
        style={{ filter: 'drop-shadow(0 6px 6px #00332e55)' }}
      />
    </div>
  )
}
export function Pill({
  children,
  tone = green,
  bg = '#ddf7ed',
}: {
  children: ReactNode
  tone?: string
  bg?: string
}) {
  return (
    <div
      style={{
        ...center,
        gap: 10,
        background: bg,
        color: tone,
        padding: '12px 21px',
        fontSize: 27,
        fontWeight: 700,
        letterSpacing: '-.03em',
        borderRadius: 50,
        width: 'fit-content',
        whiteSpace: 'nowrap',
      }}
    >
      {children}
    </div>
  )
}
export const money = (n: number) => 'Rp' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')

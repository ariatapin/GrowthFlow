import React from 'react'
import { useCurrentFrame } from 'remotion'
import {
  UsersRound,
  BriefcaseBusiness,
  Target,
  Wallet,
  Check,
  TrendingUp,
  TrendingDown,
} from 'lucide-react'
import {
  Logo,
  Screen,
  Face,
  Cursor,
  Header,
  move,
  rise,
  ramp,
  lin,
  pop,
  pos,
  row,
  center,
  card,
  mint,
  muted,
  green,
  purple,
  ink,
  money,
} from './Design'
import data from './demo.json'

export function Hook() {
  const f = useCurrentFrame(),
    lift = ramp(f, 3, 48)
  return (
    <>
      <div style={{ ...pos(0, 97, 1080), transform: move(0, 0, 0.95 + 0.05 * pop(f)) }}>
        <Logo dark size={47} />
      </div>
      <div
        style={{
          ...pos(64, 198, 952),
          textAlign: 'center',
          fontWeight: 700,
          lineHeight: 1.01,
          fontSize: 125,
          letterSpacing: '-.071em',
        }}
      >
        <div
          style={{
            color: 'white',
            transform: move(0, ramp(f, 0, 24, 38, 0)),
            opacity: lin(f, 0, 12, 0.65, 1),
          }}
        >
          From Click
        </div>
        <div style={{ ...rise(f, 3, 55), color: mint }}>to Customer.</div>
      </div>
      <Screen
        style={{
          transform:
            'perspective(1800px) ' +
            move(0, 722 * (1 - lift) + lin(f, 18, 90, 5, -10), 0.85 + 0.145 * lift) +
            ' rotateX(' +
            (26 - 22 * lift) +
            'deg) rotateZ(' +
            (-4 + 2.9 * lift) +
            'deg)',
          top: 521,
          opacity: lin(f, 3, 18),
        }}
      />
      <div
        style={{
          ...pos(310, 1062, 646, 154),
          ...card,
          ...row,
          padding: '0 30px',
          gap: 23,
          opacity: lin(f, 32, 43),
          transform: move(0, 80 * (1 - pop(f, 32)) + 0.09 * (68 - f), 0.88 + 0.12 * pop(f, 32)),
        }}
      >
        <Face size={87} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 27, letterSpacing: '-.025em', color: muted, marginBottom: 5 }}>
            Kontrak dimenangkan
          </div>
          <strong style={{ fontSize: 46, letterSpacing: '-.055em' }}>{money(data.contract)}</strong>
        </div>
        <div
          style={{
            ...center,
            background: green,
            color: 'white',
            width: 70,
            height: 70,
            borderRadius: 64,
            transform: move(0, 0, pop(f, 43)),
          }}
        >
          <Check size={43} strokeWidth={3} />
        </div>
      </div>
      <Cursor
        x={ramp(f, 16, 44, 402, 228)}
        y={ramp(f, 16, 44, 987, 866)}
        opacity={lin(f, 16, 26)}
        clicks={[44]}
      />
    </>
  )
}
const metrics = [
  ['Total prospek', 128, '', '', UsersRound, green, '#def8ef', '85,5%'],
  ['Peluang aktif', 36, '', '', BriefcaseBusiness, purple, '#edeaff', ''],
  ['Tingkat menang', 64, '', '%', Target, '#f38132', '#fff0df', '4,0%'],
  ['Nilai kontrak', 186, 'Rp', ' jt', Wallet, '#4181e5', '#e5efff', '97,9%'],
] as const
export function Dashboard() {
  const f = useCurrentFrame(),
    t = ramp(f, 21, 87),
    colors = [green, purple, '#5096ea', '#f2aa51']
  return (
    <>
      <Header one="Your business," two="at a glance." />
      <div
        style={{
          ...pos(80, 414, 920),
          transform: move(0, lin(f, 0, 119, 9, -10), lin(f, 0, 119, 0.98, 1.005)),
        }}
      >
        {metrics.map(([name, count, prefix, suffix, Icon, color, bg, change], i) => {
          const d = i * 4 + 3
          return (
            <div
              key={name}
              style={{
                ...card,
                ...pos((i % 2) * 470, Math.floor(i / 2) * 191, 450, 172),
                ...rise(f, d),
                padding: '22px 28px',
              }}
            >
              <div style={{ ...row, gap: 14, fontSize: 28, letterSpacing: '-.035em' }}>
                <div
                  style={{
                    ...center,
                    background: bg,
                    width: 50,
                    height: 50,
                    borderRadius: 14,
                    color,
                  }}
                >
                  <Icon size={30} />
                </div>
                {name}
              </div>
              <div style={{ ...row, justifyContent: 'space-between', marginTop: 9 }}>
                <b style={{ fontSize: 55, letterSpacing: '-.06em' }}>
                  {prefix}
                  {Math.round(ramp(f, d, d + 42, 0, count))}
                  {suffix}
                </b>
                {change && (
                  <div
                    style={{
                      ...row,
                      gap: 6,
                      fontSize: 24,
                      color: i === 2 ? '#bf3649' : green,
                      opacity: lin(f, d + 18, d + 29),
                    }}
                  >
                    {i === 2 ? <TrendingDown /> : <TrendingUp />}
                    {change}
                  </div>
                )}
              </div>
            </div>
          )
        })}
        <div style={{ ...pos(0, 382, 920, 305), ...card, ...rise(f, 13), padding: '25px 32px' }}>
          <div style={{ ...row, justifyContent: 'space-between' }}>
            <b style={{ fontSize: 32, letterSpacing: '-.045em' }}>Performa penjualan</b>
            <span style={{ color: muted, fontSize: 24 }}>1 – 7 Des 2026</span>
          </div>
          <svg style={pos(37, 87, 842, 165)} viewBox="0 0 600 215" preserveAspectRatio="none">
            <defs>
              <clipPath id="plot">
                <rect x="0" width={600 * t} height="215" />
              </clipPath>
              {colors.slice(0, 2).map((c, i) => (
                <linearGradient id={'area' + i} key={i} x2="0" y2="1">
                  <stop stopColor={c} stopOpacity=".25" />
                  <stop offset="1" stopColor={c} stopOpacity="0" />
                </linearGradient>
              ))}
            </defs>
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={'M0 ' + i * 53 + 'h600'} stroke="#cee2db" strokeDasharray="5 5" />
            ))}
            <g clipPath="url(#plot)">
              {data.graph.map((d, i) => (
                <g key={i}>
                  <path d={d + ' V215H0Z'} fill={'url(#area' + i + ')'} />
                  <path
                    d={d}
                    fill="none"
                    stroke={colors[i]}
                    strokeWidth="5"
                    vectorEffect="non-scaling-stroke"
                  />
                </g>
              ))}
            </g>
          </svg>
          <div style={{ ...row, ...pos(35, 252), fontSize: 23, color: muted }}>
            {['Prospek masuk', 'Peluang baru'].map((s, i) => (
              <span key={s} style={row}>
                <i style={{ width: 14, height: 14, background: colors[i], borderRadius: 20 }} />
                {s}
              </span>
            ))}
          </div>
        </div>
        <div
          style={{
            ...card,
            ...pos(0, 706, 920, 143),
            ...row,
            ...rise(f, 27),
            padding: '0 32px',
            justifyContent: 'space-between',
          }}
        >
          <b style={{ fontSize: 29, lineHeight: 1.15 }}>
            Sumber
            <br />
            prospek
          </b>
          <svg width={103} height={103} viewBox="0 0 100 100">
            {[41, 27, 20, 12].map((n, i) => (
              <circle
                key={i}
                cx={50}
                cy={50}
                r={39}
                fill="none"
                stroke={colors[i]}
                strokeWidth={18}
                pathLength={100}
                strokeDasharray={[(n - 1) * ramp(f, 34 + i * 6, 63 + i * 6), 100].join(' ')}
                transform={'rotate(' + (-90 + [0, 41, 68, 88][i] * 3.6) + ' 50 50)'}
              />
            ))}
          </svg>
          {['Instagram', 'Google Ads', 'Organik', 'Referensi'].map((s, i) => (
            <div
              key={s}
              style={{
                ...rise(f, 38 + i * 5, 14),
                fontSize: 21,
                textAlign: 'center',
                color: muted,
              }}
            >
              {s}
              <div style={{ fontSize: 30, fontWeight: 700, marginTop: 6, color: ink }}>
                {[41, 27, 20, 12][i]}%
              </div>
            </div>
          ))}
        </div>
      </div>
      <Cursor
        x={ramp(f, 41, 93, 350, 904)}
        y={ramp(f, 41, 93, 1080, 905)}
        clicks={[92]}
        opacity={Math.min(lin(f, 41, 52), lin(f, 103, 116, 1, 0))}
      />
    </>
  )
}

export function Closing() {
  const f = useCurrentFrame()
  return (
    <>
      <Screen
        file="final"
        style={{
          top: 365,
          transform: move(0, ramp(f, 14, 38, 0, -56), ramp(f, 0, 32, 1, 0.68)),
          opacity: lin(f, -4, 4) * lin(f, 17, 33, 1, 0),
        }}
      />
      <div
        style={{
          ...pos(64, 222, 952),
          textAlign: 'center',
          color: 'white',
          opacity: lin(f, 24, 35),
          transform: move(0, 48 * (1 - pop(f, 24)), ramp(f, 24, 49, 0.8, 1)),
        }}
      >
        <div style={{ ...center, gap: 16, height: 150, alignItems: 'flex-start', paddingTop: 15 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              style={{
                width: 42,
                borderRadius: '12px 5px 12px 5px',
                height: 75 + 8 * i,
                background: ['#63c8ae', '#87e7c6', '#b6f4cf'][i],
                transform: move(0, (2 - i) * 24, pop(f, 24 + i * 3)),
              }}
            />
          ))}
        </div>
        <div style={{ fontSize: 114, fontWeight: 700, letterSpacing: '-.07em' }}>GrowthFlow</div>
        <div style={{ ...rise(f, 32), fontSize: 39, marginTop: 12, letterSpacing: '-.035em' }}>
          AI CRM &amp; Marketing Automation
        </div>
        <div
          style={{
            ...center,
            gap: 14,
            fontSize: 62,
            fontWeight: 700,
            letterSpacing: '-.058em',
            color: mint,
            marginTop: 121,
          }}
        >
          {['Connect.', 'Automate.', 'Grow.'].map((w, i) => (
            <div key={i} style={rise(f, 42 + i * 6)}>
              {w}
            </div>
          ))}
        </div>
        <div style={{ ...rise(f, 60, 20), fontSize: 29, color: '#bbd9d3', marginTop: 170 }}>
          Designed &amp; Developed by
        </div>
        <div
          style={{
            ...rise(f, 63, 25),
            fontSize: 51,
            letterSpacing: '-.045em',
            fontWeight: 700,
            marginTop: 9,
          }}
        >
          Aria Tapin
        </div>
      </div>
    </>
  )
}

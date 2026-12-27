import React from 'react'
import { useCurrentFrame } from 'remotion'
import {
  UserPlus,
  CalendarClock,
  MessageCircle,
  OctagonPause,
  Check,
  Trophy,
  ArrowRight,
  Workflow,
} from 'lucide-react'
import {
  Face,
  Screen,
  Header,
  Cursor,
  Pill,
  move,
  ramp,
  lin,
  rise,
  pop,
  pos,
  card,
  center,
  row,
  ink,
  muted,
  green,
  mint,
  money,
} from './Design'
import data from './demo.json'
const stages = ['Penjajakan', 'Penawaran', 'Negosiasi']
const colors = ['#2967c6', '#7151c5', '#b96207']
const tints = ['#e4efff', '#ede9ff', '#ffefd8']
export function Pipeline() {
  const f = useCurrentFrame()
  const zoom = ramp(f, 14, 31)
  const drag = ramp(f, 44, 60) + ramp(f, 70, 87)
  const lift = lin(f, 40, 46) - lin(f, 58, 64) + lin(f, 67, 73) - lin(f, 84, 90)
  const win = ramp(f, 102, 115)
  const selected = Math.round(drag)
  const x = 89 + 307 * drag,
    y = 602 - 30 * lift
  const gx = x + 221,
    gy = y + 62
  const cursorX = ramp(f, 25, 40, 157, 310) + (gx - 310) - ramp(f, 88, 102, 0, 130)
  const cursorY = ramp(f, 25, 40, 989, 664) + (gy - 664) + ramp(f, 88, 102, 0, 465)
  return (
    <>
      <Header one="Turn leads" two="into deals." />
      {f < 32 && (
        <Screen
          file="pipeline"
          style={{
            top: 477,
            transform: move(0, ramp(f, 0, 26, 78, -10), ramp(f, 0, 31, 0.87, 1.0)),
            opacity: lin(f, -2, 7) * (1 - zoom),
          }}
        />
      )}
      <div
        style={{ ...pos(0, 0, 1080, 1350), opacity: zoom, transform: move(0, 0, 0.9 + 0.1 * zoom) }}
      >
        <div style={{ ...pos(74, 426, 932), ...row, justifyContent: 'space-between' }}>
          <strong style={{ fontSize: 45, letterSpacing: '-.055em' }}>Pipeline</strong>
          <div style={{ ...row, fontSize: 26, color: muted }}>
            <b style={{ color: green, borderBottom: '3px solid ' + green, padding: '8px 0' }}>
              Papan
            </b>
            Daftar　Menang　Kalah
          </div>
        </div>
        {stages.map((name, i) => (
          <div
            key={name}
            style={{
              ...pos(76 + 307 * i, 520, 300, 473),
              borderRadius: 25,
              background: i === selected && !win ? '#ccece2' : '#e9f0ee',
              border: '2px solid ' + (i === selected && !win ? '#7ac4ac' : '#d7e4e1'),
              padding: '16px 11px',
            }}
          >
            <div
              style={{
                ...center,
                color: colors[i],
                background: tints[i],
                fontSize: 26,
                fontWeight: 700,
                borderRadius: 15,
                padding: 12,
                gap: 10,
              }}
            >
              <div style={{ width: 12, height: 12, borderRadius: 20, background: colors[i] }} />
              {name}
            </div>
            <div
              style={{ ...pos(11, 82, 274, 164), border: '3px dashed #b6d4c9', borderRadius: 20 }}
            />
            <div
              style={{
                ...pos(11, 263, 274, 185),
                opacity: 1 - win,
                padding: 16,
                borderRadius: 20,
                background: 'white',
              }}
            >
              <div style={{ ...row, fontSize: 22, fontWeight: 700, gap: 8 }}>
                <Face size={43} index={[3, 2, 1][i]} />
                {['Siti Aisyah', 'Reza Aditya', 'Dinda Maharani'][i]}
              </div>
              <div style={{ fontSize: 22, color: muted, marginTop: 21 }}>
                {['Katalog web', 'Digital marketing', 'Website perusahaan'][i]}
              </div>
              <b style={{ fontSize: 28, lineHeight: 1.8 }}>{money([9e6, 12.5e6, 18e6][i])}</b>
            </div>
          </div>
        ))}
        <div
          style={{
            ...pos(x, y, 274, 164),
            ...card,
            borderRadius: 20,
            border: '3px solid ' + green,
            padding: '14px 13px',
            opacity: 1 - win,
            transform: move(0, 45 * win, 1 + 0.04 * lift) + ' rotate(' + 3 * lift + 'deg)',
          }}
        >
          <div style={{ ...row, gap: 8, fontSize: 22, letterSpacing: '-.04em' }}>
            <Face size={40} />
            <b>{data.name}</b>
          </div>
          <div style={{ marginTop: 14, fontSize: 22, color: muted }}>Katalog web</div>
          <b style={{ fontSize: 30, lineHeight: 1.6 }}>{money(data.contract)}</b>
        </div>
        <div
          style={{
            ...card,
            ...pos(83, 1030, 914, 190),
            ...row,
            padding: '0 33px',
            gap: 22,
            opacity: 1 - win,
          }}
        >
          <Face size={84} />
          <div style={{ flex: 1, fontSize: 32, letterSpacing: '-.04em' }}>
            <b>{data.name}</b>
            <div style={{ color: muted, fontSize: 25, marginTop: 9 }}>PT Contoh Nusantara</div>
          </div>
          {f < 85 ? (
            <Pill tone={colors[selected]} bg={tints[selected]}>
              {stages[selected]}
            </Pill>
          ) : (
            <div
              style={{
                ...center,
                ...rise(f, 85, 10),
                background: green,
                padding: '22px 27px',
                borderRadius: 17,
                color: 'white',
                fontWeight: 700,
              }}
            >
              <Check size={29} />
              Menang
            </div>
          )}
        </div>
      </div>
      {f >= 102 && (
        <div
          style={{
            ...pos(80, 847, 920, 370),
            textAlign: 'center',
            borderRadius: 37,
            color: 'white',
            background: 'linear-gradient(118deg,#073b35,#007e69)',
            boxShadow: '0 23px 53px #02453940',
            opacity: win,
            transform: move(0, 60 * (1 - win), 0.85 + 0.15 * pop(f, 102)),
          }}
        >
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i * Math.PI) / 8,
              t = ramp(f, 106, 140)
            return (
              <div
                key={i}
                style={{
                  ...pos(454 + Math.cos(a) * 355 * t, 116 + Math.sin(a) * 109 * t, 10, 23),
                  borderRadius: 9,
                  background: i % 2 ? mint : '#fbe488',
                  opacity: 1 - lin(f, 119, 140),
                  transform: 'rotate(' + (120 * t + i * 71) + 'deg)',
                }}
              />
            )
          })}
          <div
            style={{
              ...center,
              margin: '35px auto 21px',
              borderRadius: 60,
              width: 90,
              height: 90,
              background: mint,
              color: ink,
              transform: move(0, 0, pop(f, 105)),
            }}
          >
            <Trophy size={48} />
          </div>
          <b style={{ fontSize: 38, letterSpacing: '-.04em' }}>Menang · {data.name}</b>
          <div style={{ fontSize: 27, color: '#c9eee2', margin: '21px 0 0' }}>Nilai kontrak</div>
          <strong style={{ fontSize: 69, lineHeight: 1.18, letterSpacing: '-.07em' }}>
            {money(data.contract)}
          </strong>
        </div>
      )}
      <Cursor
        x={cursorX}
        y={cursorY}
        clicks={[41, 66, 102]}
        opacity={lin(f, 26, 35) * (1 - lin(f, 103, 112))}
      />
    </>
  )
}

export function Automation() {
  const f = useCurrentFrame()
  const steps = [
    [UserPlus, 'New Lead', 'Prospek baru'],
    [CalendarClock, 'Follow-up', 'Jadwal dibuat · 2 hari kerja'],
    [MessageCircle, 'Customer Response', 'Pelanggan membalas'],
    [OctagonPause, 'Stop', 'Email otomatis dihentikan'],
  ] as const
  return (
    <>
      <Header one="Automate the" two="follow-up." />
      <div style={{ ...card, ...pos(86, 414, 908, 829), ...rise(f, 1, 72), padding: 39 }}>
        <div style={{ ...row, gap: 23 }}>
          <Face size={81} index={2} />
          <div style={{ flex: 1, fontSize: 35, letterSpacing: '-.045em' }}>
            <b>{data.other}</b>
            <div style={{ fontSize: 26, color: muted, marginTop: 5 }}>Natura Labs</div>
          </div>
          <Pill tone="#7450a9" bg="#f2eaff">
            Penawaran
          </Pill>
        </div>
        <div style={{ ...pos(40, 147, 825, 2), background: '#e0eae7' }} />
        <div style={{ ...pos(44, 177), ...row, color: green, fontWeight: 700, fontSize: 27 }}>
          <Workflow size={31} />
          Otomasi
        </div>
        <svg style={pos(72, 258, 32, 410)}>
          <path d="M15 0V410" stroke="#deece7" strokeWidth={6} strokeDasharray="8 8" />
          <path
            d="M15 0V410"
            stroke="#08ad89"
            strokeWidth={6}
            strokeDasharray={410}
            strokeDashoffset={410 * (1 - lin(f, 15, 80))}
          />
        </svg>
        {steps.map(([Icon, label, detail], i) => {
          const at = 9 + i * 22,
            active = lin(f, at, at + 6),
            glow = Math.sin(Math.PI * lin(f, at, at + 20))
          return (
            <div
              key={i}
              style={{
                ...pos(39, 224 + i * 132, 820, 114),
                ...row,
                gap: 34,
                opacity: lin(f, 3 + i * 3, 14 + i * 3) * (0.45 + 0.55 * active),
              }}
            >
              <div
                style={{
                  ...center,
                  borderRadius: 60,
                  width: 94,
                  height: 94,
                  color: active ? 'white' : muted,
                  background: active ? (i === 3 ? ink : green) : '#e9f3ee',
                  boxShadow:
                    '0 0 0 ' + 12 * glow + 'px #45efbd44,0 0 ' + 56 * glow + 'px #13c79a88',
                  transform: move(0, 0, 1 + glow * 0.085),
                }}
              >
                <Icon size={45} />
              </div>
              <div style={{ flex: 1, transform: move(14 * (1 - active), 0) }}>
                <b style={{ fontSize: 39, letterSpacing: '-.045em' }}>{label}</b>
                <div style={{ fontSize: 26, color: muted, marginTop: 5 }}>{detail}</div>
              </div>
              <div
                style={{
                  ...center,
                  background: '#d5f7e9',
                  borderRadius: 50,
                  width: 52,
                  height: 52,
                  color: green,
                  transform: move(0, 0, pop(f, at + 4)),
                }}
              >
                <Check size={34} strokeWidth={3} />
              </div>
            </div>
          )
        })}
        <div
          style={{
            ...pos(32, 737, 840, 63),
            ...center,
            ...rise(f, 79, 15),
            fontSize: 26,
            color: '#095744',
            background: '#dbf8ed',
            borderRadius: 14,
            fontWeight: 700,
          }}
        >
          Kotak keluar simulasi <ArrowRight size={25} /> 0 email terkirim
        </div>
      </div>
    </>
  )
}

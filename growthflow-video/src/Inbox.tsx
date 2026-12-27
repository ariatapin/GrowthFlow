import React from 'react'
import { useCurrentFrame } from 'remotion'
import {
  ArrowUpRight,
  Bookmark,
  CheckCheck,
  ChevronLeft,
  Heart,
  MessageCircle,
  MoreHorizontal,
  Send,
  Sparkles,
  Wallet,
  LayoutTemplate,
  ArrowUp,
  Phone,
  Camera,
  Plus,
  ChevronRight,
  Instagram,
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
  money,
} from './Design'
import data from './demo.json'

function Ad() {
  return (
    <div style={{ ...pos(0, 0, 480, 798), background: 'white' }}>
      <div
        style={{
          ...pos(26, 58, 428),
          ...row,
          fontWeight: 700,
          fontSize: 29,
          letterSpacing: '-.04em',
        }}
      >
        <Instagram size={34} />
        Instagram
      </div>
      <div style={{ ...pos(22, 116, 435), ...row, gap: 12, fontSize: 24 }}>
        <div
          style={{
            ...center,
            width: 52,
            height: 52,
            borderRadius: 55,
            background: '#163e34',
            color: '#c8ed77',
            fontWeight: 700,
          }}
        >
          A
        </div>
        <div style={{ flex: 1 }}>
          <b>studio.akar</b>
          <div style={{ fontSize: 19, color: muted }}>Bersponsor</div>
        </div>
        <MoreHorizontal />
      </div>
      <div
        style={{
          ...pos(0, 190, 480, 386),
          overflow: 'hidden',
          background: 'linear-gradient(138deg,#183d32,#0b221a)',
          padding: 27,
          color: 'white',
        }}
      >
        <b style={{ fontSize: 47, letterSpacing: '-.064em', lineHeight: 1.03 }}>
          Website katalog
          <br />
          <span style={{ color: '#c5ed80' }}>untuk bisnismu.</span>
        </b>
        <div
          style={{
            ...pos(46, 159, 394, 243),
            transform: 'perspective(900px) rotateY(-14deg) rotateZ(-6deg)',
            borderRadius: 16,
            background: '#f3eddc',
            color: '#453718',
            padding: 18,
            boxShadow: '-10px 10px 0 #9cca70',
          }}
        >
          <div style={{ ...row, justifyContent: 'space-between', fontSize: 17 }}>
            <b>Ruang.</b>
            <div>Produk　 Koleksi　 ☰</div>
          </div>
          <div style={{ fontFamily: 'Georgia', fontSize: 34, marginTop: 34, lineHeight: 1 }}>
            Lampu
            <br />
            Senja
          </div>
          <div
            style={{
              ...pos(17, 175),
              padding: '7px 17px',
              background: '#393221',
              color: '#fff',
              borderRadius: 18,
              fontSize: 14,
            }}
          >
            Lihat koleksi
          </div>
          <div
            style={{
              ...pos(179, 51, 191, 165),
              borderRadius: 10,
              background: 'radial-gradient(circle at 40% 50%,#ffefa4,#d5a567)',
            }}
          >
            <div
              style={{
                ...pos(52, 67, 88, 83),
                background: 'linear-gradient(90deg,#a94a16,#f79a39,#993c0e)',
                borderRadius: '50% 50% 28% 28%',
                boxShadow: '10px 9px 10px #76370055',
              }}
            />
            <div
              style={{
                ...pos(22, 18, 147, 74),
                borderRadius: '100px 100px 5px 5px',
                background: 'radial-gradient(ellipse at 35% 30%,#ffc768,#ee7025 57%,#b83914)',
                boxShadow: '0px 10px 20px #ffd051',
              }}
            />
          </div>
        </div>
      </div>
      <div
        style={{
          ...pos(0, 576, 480, 71),
          ...row,
          padding: '0 24px',
          background: '#087e61',
          color: 'white',
          fontWeight: 700,
          fontSize: 24,
        }}
      >
        <MessageCircle size={31} />
        Kirim WhatsApp
        <ChevronRight style={{ marginLeft: 'auto' }} />
      </div>
      <div style={{ ...pos(26, 672, 426), ...row, gap: 24 }}>
        <Heart size={34} />
        <MessageCircle size={34} />
        <Send size={33} />
        <Bookmark style={{ marginLeft: 'auto' }} size={33} />
      </div>
    </div>
  )
}
function ChatPhone({ f }: { f: number }) {
  const send = ramp(f, 86, 97)
  return (
    <div
      style={{
        ...pos(0, 0, 480, 798),
        background: '#e9f1eb',
        transform: move(ramp(f, 44, 56, 500, 0)),
      }}
    >
      <div
        style={{
          ...pos(0, 0, 480, 139),
          ...row,
          padding: '44px 26px 0',
          background: '#096557',
          color: 'white',
        }}
      >
        <ChevronLeft />
        <div
          style={{
            ...center,
            width: 57,
            height: 57,
            borderRadius: 60,
            background: '#bfea92',
            color: ink,
          }}
        >
          A
        </div>
        <div style={{ flex: 1 }}>
          <b>Studio Akar</b>
          <div style={{ fontSize: 20 }}>WhatsApp</div>
        </div>
        <Phone />
      </div>
      <div
        style={{
          ...pos(181, 177),
          background: 'white',
          color: muted,
          padding: '7px 19px',
          borderRadius: 17,
          fontSize: 22,
        }}
      >
        Hari ini
      </div>
      <div
        style={{
          ...pos(71, 255, 381),
          background: '#ccf7cf',
          borderRadius: '23px 0 23px 23px',
          padding: 23,
          lineHeight: 1.3,
          boxShadow: '0 3px 5px #0001',
          transform: move(0, 335 * (1 - send)),
          opacity: lin(f, 86, 91),
        }}
      >
        {data.first}
        <div style={{ ...row, justifyContent: 'flex-end', color: muted, fontSize: 20 }}>
          10.00 <CheckCheck color="#2289cd" />
        </div>
      </div>
      <div style={{ ...pos(14, 540, 452, 132), ...row, gap: 10, alignItems: 'flex-end' }}>
        <div
          style={{
            ...row,
            flex: 1,
            borderRadius: 30,
            background: 'white',
            fontSize: 26,
            lineHeight: 1.32,
            padding: 18,
            gap: 9,
          }}
        >
          <Plus size={22} />
          <div style={{ flex: 1 }}>
            {f < 86
              ? data.first.slice(0, Math.ceil(lin(f, 50, 76, 0, data.first.length)))
              : 'Pesan'}
          </div>
          <Camera size={25} />
        </div>
        <div
          style={{
            ...center,
            width: 69,
            height: 69,
            background: green,
            borderRadius: '50%',
            color: 'white',
          }}
        >
          <Send size={32} />
        </div>
      </div>
    </div>
  )
}
export function Capture() {
  const f = useCurrentFrame(),
    handoff = ramp(f, 105, 129)
  return (
    <>
      <Header one="Capture every" two="opportunity." demo />
      <div
        style={{
          ...pos(287, 416, 506, 824),
          borderRadius: 68,
          border: '13px solid #132923',
          overflow: 'hidden',
          background: 'white',
          boxShadow: '0 22px 60px #002c2345,0 0 0 4px #81958e',
          transform:
            'perspective(1650px) ' +
            move(-380 * handoff, 100 * (1 - pop(f, 2)), 0.94 + 0.06 * pop(f, 2)) +
            ' rotateY(' +
            ramp(f, 1, 43, -17, 0) +
            'deg) rotateZ(' +
            ramp(f, 0, 40, -4, 0) +
            'deg)',
          opacity: lin(f, 1, 11) * (1 - handoff),
        }}
      >
        <Ad />
        <ChatPhone f={f} />
        <div style={{ ...pos(173, 13, 134, 29), background: '#11211b', borderRadius: 35 }} />
        <div style={{ ...pos(150, 770, 180, 8), borderRadius: 10, background: '#203631' }} />
      </div>
      <Cursor
        x={ramp(f, 16, 40, 890, 650) + ramp(f, 57, 82, 0, 83)}
        y={ramp(f, 16, 40, 1160, 1043) + ramp(f, 57, 82, 0, 23)}
        clicks={[42, 86]}
        opacity={Math.min(lin(f, 14, 26), lin(f, 89, 97, 1, 0))}
      />
      {f >= 105 && (
        <>
          <Screen
            file="inbox"
            style={{
              top: 456,
              transform: move(210 * (1 - handoff), 0, lin(f, 119, 179, 0.98, 1)),
              opacity: handoff,
            }}
          />
          <div
            style={{
              ...pos(115, 907, 850, 292),
              ...card,
              padding: 36,
              ...rise(f, 116, 85),
              transform: move(0, 85 * (1 - pop(f, 116)), 0.92 + 0.08 * pop(f, 116)),
            }}
          >
            <div style={{ ...row, gap: 22 }}>
              <Face size={88} index={8} />
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 39, letterSpacing: '-.045em' }}>{data.name}</strong>
                <div style={{ ...row, fontSize: 26, color: muted, gap: 10, marginTop: 7 }}>
                  <Instagram size={25} />
                  Instagram Ads <ArrowUpRight size={25} /> WhatsApp
                </div>
              </div>
              <Pill>Prospek Baru</Pill>
            </div>
            <div
              style={{
                ...row,
                marginTop: 32,
                background: '#edf8f3',
                borderRadius: 20,
                padding: 26,
                fontSize: 33,
                letterSpacing: '-.025em',
                ...rise(f, 125, 20),
              }}
            >
              <MessageCircle size={35} color={green} />
              {data.first}
            </div>
          </div>
        </>
      )}
    </>
  )
}
export function Assistant() {
  const f = useCurrentFrame(),
    scan = lin(f, 17, 48)
  const answer = 'Boleh saya kirim contoh katalog web?'
  return (
    <>
      <Header one="Smarter conversations" two="with AI." demo />
      <div
        style={{
          ...pos(87, 404, 906, 299),
          ...card,
          ...rise(f, -3, 24),
          transform: move(0, 0, ramp(f, 0, 25, 0.83, 1)),
          overflow: 'hidden',
        }}
      >
        <div style={{ ...row, padding: '20px 32px', borderBottom: '2px solid #e2ebe7' }}>
          <Face size={65} />
          <b style={{ fontSize: 33, letterSpacing: '-.04em' }}>{data.name}</b>
          <div style={{ marginLeft: 'auto', fontSize: 25, color: muted }}>WhatsApp · simulasi</div>
        </div>
        <div
          style={{
            ...pos(29, 129, 844, 136),
            background: '#eff6f3',
            padding: '23px 30px',
            fontSize: 34,
            lineHeight: 1.33,
            letterSpacing: '-.03em',
            borderRadius: '5px 25px 25px 25px',
            ...rise(f, 4, 22),
          }}
        >
          Saya perlu <b style={{ color: scan > 0.32 ? green : ink }}>katalog web</b> untuk produk
          kami.
          <br />
          Anggaran <b style={{ color: scan > 0.72 ? green : ink }}>{money(data.budget)}.</b>
        </div>
        <div
          style={{
            ...pos(0, 109 + 170 * scan, 906, 4),
            opacity: Math.sin(Math.PI * scan),
            background: '#0eb992',
            boxShadow: '0 0 35px 12px #28eca384',
          }}
        />
      </div>
      <div
        style={{
          ...pos(112, 732, 856, 493),
          ...card,
          ...rise(f, 19, 60),
          borderColor: '#a5dcc8',
          background: 'linear-gradient(135deg,#ecfff6,#fff)',
          padding: '33px 37px',
        }}
      >
        <div
          style={{ ...row, color: green, fontWeight: 700, fontSize: 37, letterSpacing: '-.04em' }}
        >
          <Sparkles size={41} style={{ transform: 'rotate(' + ramp(f, 20, 58, -70, 0) + 'deg)' }} />
          AI simulasi{' '}
          <span style={{ marginLeft: 'auto', fontWeight: 400, fontSize: 24 }}>
            {f < 51 ? 'Menganalisis…' : 'Ringkasan kebutuhan'}
          </span>
        </div>
        {[
          [LayoutTemplate, 'Kebutuhan', 'Website katalog'],
          [Wallet, 'Anggaran', money(data.budget)],
        ].map(([Icon, label, value], i) => {
          const Symbol = Icon as typeof Wallet
          return (
            <div
              key={i}
              style={{
                ...row,
                ...rise(f, 34 + i * 12, 13),
                marginTop: 28,
                height: 60,
                fontSize: 31,
                color: muted,
                borderBottom: '2px solid #cde9de',
                paddingBottom: 19,
              }}
            >
              <Symbol size={32} />
              {String(label)}
              <b style={{ marginLeft: 'auto', color: ink, fontSize: 36, letterSpacing: '-.04em' }}>
                {String(value)}
              </b>
            </div>
          )
        })}
        <div style={{ ...rise(f, 58, 18), marginTop: 30, fontSize: 26, color: muted }}>
          Rekomendasi balasan · contoh
        </div>
        <div
          style={{
            ...row,
            ...rise(f, 61, 16),
            marginTop: 18,
            padding: '17px 22px',
            height: 112,
            background: '#d8f6e9',
            borderRadius: 19,
            fontSize: 31,
            lineHeight: 1.21,
          }}
        >
          <span style={{ flex: 1 }}>
            {answer.slice(0, Math.floor(lin(f, 62, 89, 0, answer.length)))}
          </span>
          <span
            style={{
              ...center,
              background: green,
              borderRadius: 50,
              width: 54,
              height: 54,
              color: 'white',
            }}
          >
            <ArrowUp size={32} />
          </span>
        </div>
      </div>
    </>
  )
}

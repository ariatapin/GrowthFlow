import { useState, Fragment } from 'react'
import {
  UsersRound,
  BriefcaseBusiness,
  Target,
  Wallet,
  TrendingUp,
  TrendingDown,
  ChartSpline,
  Ellipsis,
  Minus,
} from 'lucide-react'
import { PieChart, Pie, Cell } from 'recharts'
import { byId, money, time } from '../lib/shared'
import { performanceFor } from '../lib/performance'
import { useCRM, Title, Dialog, Link, Empty, Person } from './core'
import { Period, abbreviated } from './period'
import { Guide } from './guide'
import { Agenda, DealTable } from './sales'
import type { Lead, Deal } from '@prisma/client'
const colors = ['#009982', '#8171dc', '#5096ea', '#f2aa51', '#9aabaa', '#bd778b']
const cards = [
  ['Total prospek', UsersRound, '#009e83', '#dcf7ef'],
  ['Peluang aktif', BriefcaseBusiness, '#7861df', '#eeeafe'],
  ['Tingkat menang', Target, '#ea9144', '#fff0df'],
  ['Nilai kontrak', Wallet, '#4484df', '#e7f1ff'],
] as const
const dateLabel = (date: string) =>
  new Date(date + 'T00:00:00+07:00').toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    timeZone: 'Asia/Jakarta',
  })
const pretty = (s: string) => (s === 'instagram' ? 'Instagram' : s)
type Results = { title: string; leads?: Lead[]; deals?: Deal[]; sources?: boolean }
type Series = ReturnType<typeof performanceFor>['series']
function pathFor(values: number[], height: number, width: number, high: number, low = 0) {
  return values
    .map((v, i) => {
      const x = (i * width) / (values.length - 1)
      const y = (value: number) => (height * (high - value)) / (high - low)
      const step = width / (values.length - 1)
      return i === 0
        ? 'M0 ' + y(v)
        : 'C' +
            (x - 0.58 * step) +
            ' ' +
            y(values[i - 1]) +
            ' ' +
            (x - 0.42 * step) +
            ' ' +
            y(v) +
            ' ' +
            x +
            ' ' +
            y(v)
    })
    .join(' ')
}
function Spark({ values, index }: { values: number[]; index: number }) {
  if (values.length < 2) return null
  const color = cards[index][2],
    lo = Math.min(...values),
    hi = Math.max(...values)
  const path = pathFor(
    values,
    38,
    100,
    hi + Math.max(0.2, (hi - lo) * 0.13),
    lo - Math.max(0.2, (hi - lo) * 0.1),
  )
  return (
    <svg aria-hidden="true" className="spark" viewBox="0 0 100 48" preserveAspectRatio="none">
      <defs>
        <linearGradient id={'spark' + index} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".24" />
          <stop offset="1" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={path + 'V48H0Z'} fill={'url(#spark' + index + ')'} />
      <path d={path} stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke" fill="none" />
    </svg>
  )
}
function Trend({ series, open }: { series: Series; open: (r: Results) => void }) {
  const values = [series.map((x) => x.leads.length), series.map((x) => x.newDeals.length)]
  const max = Math.max(5, Math.ceil(Math.max(...values.flat()) / 5) * 5)
  const ticks = Array.from({ length: 6 }, (_, i) => i)
  return (
    <section className="card chart">
      <div className="head">
        <h2>Performa penjualan</h2>
        <button
          className="btn tiny"
          onClick={() => open({ sources: true, title: 'Kinerja per sumber' })}
        >
          <ChartSpline size={16} />
          Rincian
        </button>
      </div>
      <div className="legend">
        {['Prospek masuk', 'Peluang baru'].map((label, i) => (
          <span key={label}>
            <i className="dot" style={{ background: colors[i] }} />
            {label}
          </span>
        ))}
      </div>
      <div className="plot">
        {ticks.map((i) => (
          <span
            key={i}
            className="ylabel"
            style={{ top: 'calc(8px + (100% - 38px) * ' + i / 5 + ')' }}
          >
            {(max * (5 - i)) / 5}
          </span>
        ))}
        <svg
          viewBox="0 0 600 215"
          preserveAspectRatio="none"
          aria-label="Grafik prospek masuk dan peluang baru"
        >
          {ticks.map((i) => (
            <path
              key={i}
              d={'M0 ' + 43 * i + 'H600'}
              stroke="#dbe5e4"
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          {values.map((v, i) => {
            const path = pathFor(v, 215, 600, max)
            return (
              <g key={i}>
                <defs>
                  <linearGradient id={'area' + i} x2="0" y2="1">
                    <stop stopColor={colors[i]} stopOpacity=".20" />
                    <stop offset="1" stopColor={colors[i]} stopOpacity=".01" />
                  </linearGradient>
                </defs>
                <path d={path + 'V215H0Z'} fill={'url(#area' + i + ')'} />
                <path
                  d={path}
                  stroke={colors[i]}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={2.7}
                  fill="none"
                />
              </g>
            )
          })}
        </svg>
        {series.map(({ at, leads, newDeals }, i) => {
          const left = 'calc(30px + (100% - 43px) * ' + i / (series.length - 1) + ')'
          const label = dateLabel(at)
          return (
            <Fragment key={at}>
              <button
                className="hit"
                style={{ left, width: 85 / series.length + '%' }}
                aria-label={
                  label + ', ' + leads.length + ' prospek, ' + newDeals.length + ' peluang'
                }
                onClick={() => open({ title: 'Performa · ' + label, leads, deals: newDeals })}
              >
                <span className="tip">
                  <b>{label}</b>
                  <br />
                  {leads.length} prospek masuk
                  <br />
                  {newDeals.length} peluang baru
                </span>
              </button>
              {(series.length === 7 || i % 2 === 0) && (
                <span
                  style={{ left }}
                  className={
                    'xlabel ' + (series.length === 15 && i % 4 === 2 && i !== 14 ? 'desk' : '')
                  }
                >
                  {label}
                </span>
              )}
            </Fragment>
          )
        })}
      </div>
    </section>
  )
}

export function Overview() {
  const { d } = useCRM(),
    [span, set] = useState(7),
    [view, open] = useState<Results | null>(null)
  const { summary: r, series, deltas } = performanceFor(d, span)
  const stats = [
    r.leads.length,
    r.active.length,
    r.rate == null ? '—' : r.rate.toLocaleString('id-ID') + '%',
    abbreviated(r.total),
  ]
  const sparks = [
    series.map((v) => v.leads.length),
    series.map((v) => v.active.length),
    series.flatMap((v) => (v.rate == null ? [] : [v.rate])),
    series.map((v) => v.total),
  ]
  const results = [
    { title: 'Total prospek · permintaan unik', leads: r.leads },
    { title: 'Peluang aktif saat ini', deals: r.active },
    { title: 'Peluang ditutup · menang dan kalah', deals: r.closed },
    { title: 'Nilai kontrak · transaksi menang', deals: r.won },
  ]
  const sources = [...new Set(r.leads.map((l) => l.source))]
    .map((name) => {
      const leads = r.leads.filter((l) => l.source === name)
      return { name, count: leads.length, leads }
    })
    .sort((a, b) => b.count - a.count)
  const scope = [
    ...new Set([
      ...r.leads.map((l) => l.source),
      ...[...r.active, ...r.closed].map((x) => byId(d.leads, x.leadId)!.source),
    ]),
  ]
  const attention = r.active.filter(
    (x) => !d.tasks.some((t) => t.dealId === x.id && !t.done && t.due),
  )
  return (
    <>
      <Title
        actions={
          <>
            <Period span={span} set={set} />
            <Guide home route="home" />
          </>
        }
      >
        Ringkasan
      </Title>
      <div className="grid">
        <div className="grid stats metrics">
          {cards.map(([label, Icon, color, background], i) => {
            const change = deltas[i]
            const Delta = !change ? Minus : change > 0 ? TrendingUp : TrendingDown
            return (
              <button
                className="card stat"
                key={label}
                onClick={() => open(results[i])}
                title={label + ' · ' + (i === 3 ? money(r.total) : stats[i])}
              >
                <span className="mini">
                  <span className="ico" style={{ color, background }}>
                    <Icon size={19} />
                  </span>
                  {label}
                </span>
                <span className="big">{stats[i]}</span>
                <span
                  className={'diff ' + (change && change < 0 ? 'down' : '')}
                  title={i === 1 ? 'Dibanding posisi awal periode' : 'Dibanding periode sebelumnya'}
                >
                  {change != null && <Delta size={16} />}
                  {change == null
                    ? '—'
                    : Math.abs(change).toLocaleString('id-ID', {
                        maximumFractionDigits: 1,
                        minimumFractionDigits: 1,
                      }) + '%'}
                </span>
                <Spark values={sparks[i]} index={i} />
              </button>
            )
          })}
        </div>
        <div className="duo">
          <Trend series={series} open={open} />
          <Agenda compact />
        </div>
        <div className="duo">
          <section className="card">
            <div className="head">
              <h2>Peluang aktif</h2>
              <Link to="board">Lihat semua</Link>
            </div>
            <DealTable rows={r.active.slice(0, 5)} />
          </section>
          <section className="card">
            <div className="head">
              <h2>Sumber prospek</h2>
              <button
                className="iconBtn"
                aria-label="Rincian sumber"
                onClick={() => open({ sources: true, title: 'Kinerja per sumber' })}
              >
                <Ellipsis size={19} />
              </button>
            </div>
            {sources.length ? (
              <div className="donutWrap">
                <div className="donut">
                  <PieChart width={156} height={156} accessibilityLayer={false}>
                    <Pie
                      data={sources}
                      dataKey="count"
                      innerRadius={53}
                      outerRadius={77}
                      strokeWidth={3}
                      startAngle={90}
                      endAngle={-270}
                      isAnimationActive={false}
                    >
                      {sources.map((s, i) => (
                        <Cell key={s.name} fill={colors[i % colors.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                  <div className="hole">
                    <strong>{r.leads.length}</strong>
                    <small>Prospek</small>
                  </div>
                </div>
                <div className="sl">
                  {sources.map((s, i) => (
                    <button
                      key={s.name}
                      onClick={() => open({ title: pretty(s.name), leads: s.leads })}
                    >
                      <i className="dot" style={{ background: colors[i % colors.length] }} />
                      {pretty(s.name)}
                      <b>{Math.round((100 * s.count) / r.leads.length)}%</b>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <Empty />
            )}
          </section>
        </div>
        <div className="row between">
          <p className="footnote">
            Data simulasi · Prospek dihitung per permintaan unik. Tren dibandingkan dengan periode
            sebelumnya.
          </p>
          <Link to="home/report" primary>
            Buka laporan
          </Link>
        </div>
        {!!attention.length && (
          <section className="card padded">
            <details className="attention">
              <summary>Peluang tanpa jadwal · {attention.length}</summary>
              <DealTable rows={attention} />
            </details>
          </section>
        )}
      </div>
      {view && (
        <Dialog wide title={view.title} close={() => open(null)}>
          {view.sources && (
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Sumber</th>
                    <th>Prospek</th>
                    <th>Aktif</th>
                    <th>Menang</th>
                    <th>Nilai kontrak</th>
                  </tr>
                </thead>
                <tbody>
                  {scope.map((name) => {
                    const matching = (x: Deal) => byId(d.leads, x.leadId)?.source === name
                    const leads = r.leads.filter((l) => l.source === name),
                      won = r.won.filter(matching),
                      active = r.active.filter(matching)
                    return (
                      <tr key={name}>
                        <td>
                          <button
                            className="link"
                            onClick={() =>
                              open({ title: pretty(name), leads, deals: [...active, ...won] })
                            }
                          >
                            {pretty(name)}
                          </button>
                        </td>
                        <td>{leads.length}</td>
                        <td>{active.length}</td>
                        <td>{won.length}</td>
                        <td>{money(won.reduce((a, x) => a + (x.final || 0), 0))}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
          {view.deals && (
            <>
              <h3>Peluang · {view.deals.length}</h3>
              <DealTable rows={view.deals} />
            </>
          )}
          {view.leads && (
            <>
              <h3>Permintaan · {view.leads.length}</h3>
              {!view.leads.length && <Empty />}
              {view.leads.map((l) => (
                <div className="line" key={l.id}>
                  <Person id={l.contactId} />
                  <Link to={'leads/' + l.id}>{l.service}</Link>
                  <small>{time(l.created)}</small>
                </div>
              ))}
            </>
          )}
          <Link to="home/report">Laporan atribusi dan filter</Link>
        </Dialog>
      )}
    </>
  )
}

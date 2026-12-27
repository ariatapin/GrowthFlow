import { useState } from 'react'
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  CircleCheckBig,
  FileSignature,
  ListFilter,
  Percent,
  Sprout,
  Target,
  XCircle,
} from 'lucide-react'
import { Overview } from './overview'
import { Title } from './core'
import { Empty, Link, Person, Tag, useCRM } from './core'
import { byId, money, time } from '../lib/shared'
import { initialFilters, metrics, report } from '../lib/report'

const palette = ['#087865', '#85c3af', '#ecb050', '#8499d8', '#cb8067', '#82aa56']
const icons = [Sprout, Target, CircleCheckBig, XCircle, Percent, FileSignature]
export function Dashboard({ full }: { full: boolean }) {
  return full ? <Report /> : <Overview />
}
function Report() {
  const { d } = useCRM(),
    [filters, set] = useState(initialFilters),
    [metric, detail] = useState<number | null>(null),
    [show, toggle] = useState(true)
  const r = report(d, filters),
    num = [
      r.leads.length,
      r.active.length,
      r.won.length,
      r.lost.length,
      r.rate == null ? '—' : r.rate.toLocaleString('id-ID') + '%',
      money(r.total),
    ]
  const sources = [...new Set(d.leads.map((l) => l.source))]
  const chart = sources
    .filter((s) => !filters.source || filters.source === s)
    .map((name) => {
      const row = report(d, { ...filters, source: name })
      return { name, count: row.leads.length, row }
    })
    .sort((a, b) => b.count - a.count)
  const drills = [r.active, r.won, r.lost, r.closed, r.won]
  const alter = (field: string, value: string) => {
    set({ ...filters, [field]: value })
    detail(null)
  }
  const pick = (n: number, source?: string) => {
    if (source) set({ ...filters, source })
    detail(n)
    requestAnimationFrame(() =>
      document.getElementById('breakdown')?.scrollIntoView({ block: 'center' }),
    )
  }
  return (
    <div className="report stack">
      <Title
        actions={
          <>
            <Link to="home">Ringkasan</Link>
            <button className="btn" onClick={() => toggle(!show)} aria-expanded={show}>
              <ListFilter size={16} />
              Filter
            </button>
          </>
        }
      >
        Laporan atribusi
      </Title>
      <div className="row">
        <ChartNoAxesCombined size={18} />
        <strong>Kinerja penjualan</strong>
        <Tag tone="gray">Data simulasi</Tag>
      </div>
      {show && (
        <section className="panel">
          <div className="row">
            {(['start', 'end'] as const).map((k) => (
              <label key={k}>
                {k === 'start' ? 'Dari' : 'Sampai'}
                <input type="date" value={filters[k]} onChange={(e) => alter(k, e.target.value)} />
              </label>
            ))}
            {(['campaign', 'source', 'owner'] as const).map((k) => (
              <label key={k}>
                {{ campaign: 'Kampanye akuisisi', source: 'Sumber', owner: 'Pemilik' }[k]}
                <select value={filters[k]} onChange={(e) => alter(k, e.target.value)}>
                  <option value="">Semua</option>
                  {k === 'owner'
                    ? d.members
                        .filter(
                          (m) => m.role === 'Sales' && (d.me.role !== 'Sales' || m.id === d.me.id),
                        )
                        .map((m) => (
                          <option value={m.id} key={m.id}>
                            {m.name}
                          </option>
                        ))
                    : [...new Set(d.leads.map((l) => l[k]))]
                        .filter(Boolean)
                        .map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
            ))}
            <button
              className="btn"
              onClick={() => {
                set(initialFilters)
                detail(null)
              }}
            >
              Hapus filter
            </button>
          </div>
          <small>
            Tanggal berlaku pada permintaan masuk, penutupan, dan keputusan email. Peluang aktif
            menunjukkan posisi saat ini. {r.contacts} kontak unik. Tingkat kemenangan dihitung dari
            hasil yang sudah ditutup.
          </small>
          {filters.start && filters.end && filters.start > filters.end && (
            <span className="error">Tanggal akhir mendahului tanggal awal.</span>
          )}
        </section>
      )}
      <div className="metrics">
        {metrics.map((m, i) => {
          const Icon = icons[i]
          return (
            <button key={m} aria-pressed={metric === i} onClick={() => pick(i)}>
              <span>
                <Icon size={16} />
                {m}
              </span>
              <strong>{num[i]}</strong>
              <ArrowUpRight size={14} />
            </button>
          )
        })}
      </div>
      {metric !== null && (
        <section id="breakdown" className="panel">
          <div className="row between">
            <h2>
              {metrics[metric]} · {metric === 0 ? r.leads.length : drills[metric - 1].length}{' '}
              rincian
            </h2>
            <button onClick={() => detail(null)}>Tutup rincian</button>
          </div>
          {metric === 0
            ? r.leads.map((l) => (
                <div className="line" key={l.id}>
                  <Person id={l.contactId} />
                  <Link to={'leads/' + l.id}>{l.service}</Link>
                  {l.source} · {time(l.created)}
                </div>
              ))
            : drills[metric - 1].map((x) => (
                <div className="line" key={x.id}>
                  <Link to={'board/' + x.id}>{x.title}</Link>
                  {byId(d.leads, x.leadId)?.source} · {x.stage} · {time(x.closed || x.since)}
                  <strong>{money(x.final)}</strong>
                </div>
              ))}
          {!(metric === 0 ? r.leads : drills[metric - 1]).length && (
            <Empty>Ubah filter untuk melihat rincian lain.</Empty>
          )}
        </section>
      )}
      <section className="panel">
        <div className="row between">
          <h2>Hasil per sumber</h2>
          <small>Simulasi · sumber pertama permintaan</small>
        </div>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {[
                  'Sumber',
                  'Permintaan',
                  'Aktif',
                  'Menang',
                  'Kalah',
                  'Nilai kontrak',
                  'Email terkirim',
                  'Email terhenti',
                ].map((s) => (
                  <th key={s}>{s}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {chart.map(({ name, row }, i) => (
                <tr key={name}>
                  <td>
                    <button onClick={() => pick(0, name)}>
                      <i style={{ background: palette[i % palette.length] }} />
                      {name}
                      <ArrowUpRight size={14} />
                    </button>
                  </td>
                  {[
                    row.leads.length,
                    row.active.length,
                    row.won.length,
                    row.lost.length,
                    money(row.total),
                  ].map((n, j) => (
                    <td key={j}>
                      <button
                        aria-label={name + ' ' + metrics[j === 4 ? 5 : j]}
                        onClick={() => pick(j === 4 ? 5 : j, name)}
                      >
                        {n}
                      </button>
                    </td>
                  ))}
                  <td>{row.sent}</td>
                  <td>{row.stopped}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <small>
          Email lanjutan dihitung terpisah dari kampanye akuisisi. Nilai kontrak belum menyatakan
          pembayaran.
        </small>
      </section>
    </div>
  )
}

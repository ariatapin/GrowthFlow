import { useState } from 'react'
import {
  GripVertical,
  Circle,
  CircleCheck,
  ChevronRight,
  CalendarCheck2,
  Plus,
  Ellipsis,
} from 'lucide-react'
import {
  Action,
  Empty,
  Field,
  Form,
  Link,
  Person,
  Tabs,
  Tag,
  useCRM,
  Title,
  Avatar,
  Stage,
  Company,
  Dialog,
  Search,
} from './core'
import { byId, money, time, stages, day, plus, local, groups, queue } from '../lib/shared'

import { LeadInfo } from './leads'
import { Period, abbreviated } from './period'
import type { Task, Deal } from '@prisma/client'
function TaskLine({ task: t, compact = false }: { task: Task; compact?: boolean }) {
  const { d } = useCRM(),
    deal = byId(d.deals, t.dealId)!,
    l = byId(d.leads, deal.leadId)!
  const can = d.me.id === t.ownerId && !t.done,
    p = { id: t.dealId, taskId: t.id }
  const status = queue(t.due, deal.promise, t.kind, d.workspace.now)
  return (
    <div className="taskRow">
      <div className="line">
        <Person id={l.contactId} />
        <div>
          <Link to={'board/' + deal.id}>{t.title}</Link>
          <small>{time(t.due)}</small>
        </div>
        {compact ? (
          <Tag tone={status === groups[0] ? 'red' : status === groups[1] ? 'amber' : ''}>
            {status}
          </Tag>
        ) : can ? (
          <Action p={{ ...p, action: 'done' }}>Selesaikan</Action>
        ) : (
          <Tag>{t.done ? 'Selesai' : byId(d.members, t.ownerId)?.name}</Tag>
        )}
      </div>
      {!compact && can && t.kind !== 'Janji' && (
        <details>
          <summary>Jadwalkan ulang</summary>
          <Form inline p={{ ...p, action: 'reschedule' }} label="Ubah jadwal">
            <Field
              type="datetime-local"
              name="due"
              label="Waktu WIB"
              value={t.due ? local(t.due) : ''}
            />
          </Form>
        </details>
      )}
    </div>
  )
}
export function Agenda({ compact = false }: { compact?: boolean }) {
  const { d, run, busy } = useCRM()
  const [tab, setTab] = useState('Terbuka'),
    [modal, setModal] = useState('')
  const now = d.workspace.now
  const tasks = d.tasks.map((t) => ({
    ...t,
    group: queue(t.due, byId(d.deals, t.dealId)?.promise || null, t.kind, now),
  }))
  const visible = tasks
    .filter((t) =>
      compact
        ? !t.done && (t.group === 'Terlambat' || t.group === 'Hari ini')
        : tab === 'Selesai'
          ? t.done
          : !t.done && (tab === 'Terbuka' || tab === t.group),
    )
    .sort((a, b) => (a.due || 'z').localeCompare(b.due || 'z'))
  const selected = byId(tasks, modal),
    own = d.deals.filter((r) => r.ownerId === d.me.id && !r.closed)
  const close = () => setModal('')
  return (
    <>
      {!compact && (
        <Title
          sub={time(now, true).split(' pukul')[0]}
          actions={
            own.length > 0 && (
              <button className="btn primary" onClick={() => setModal('new')}>
                <Plus size={18} />
                Tambah tugas
              </button>
            )
          }
        >
          Agenda
        </Title>
      )}
      <section className={'card agenda ' + (compact ? '' : 'agenda-full')}>
        {compact ? (
          <div className="head">
            <h2>Agenda hari ini</h2>
            <Link to="agenda">Lihat semua</Link>
          </div>
        ) : (
          <Tabs
            options={['Terbuka', ...groups.slice(0, 4), 'Selesai', 'Belum terjadwal']}
            active={tab}
            set={setTab}
          />
        )}
        {!visible.length && <Empty>Agenda kosong. Tambahkan tugas dari Pipeline.</Empty>}
        <div className="agenda-items">
          {visible.slice(0, compact ? 4 : undefined).map((t) => {
            const deal = byId(d.deals, t.dealId)!,
              contact = byId(d.contacts, byId(d.leads, deal.leadId)!.contactId)!
            const can =
              t.ownerId === d.me.id && !t.done && !(t.kind === 'Janji' && t.due && t.due > now)
            return (
              <div key={t.id} className="todo">
                <button
                  className={'check ' + (t.done ? 'yes' : '')}
                  disabled={!can || busy}
                  aria-label={
                    can
                      ? 'Selesaikan ' + t.title
                      : t.done
                        ? 'Selesai'
                        : 'Hanya pemilik saat jadwal tersedia'
                  }
                  onClick={() => void run({ action: 'done', id: deal.id, taskId: t.id })}
                >
                  {t.done ? <CircleCheck size={19} /> : <Circle size={19} />}
                </button>
                <button className="person" onClick={() => setModal(t.id)}>
                  <Avatar name={contact.name} size={34} />
                  <span className="fill">
                    <b className="ell">{t.title}</b>
                    <small className="ell">{contact.name}</small>
                  </span>
                </button>
                {!compact && t.group === 'Menunggu janji' && <Tag tone="amber">Menunggu janji</Tag>}
                <span
                  className={'time ' + (t.group === 'Terlambat' && !t.done ? 'over' : '')}
                  title={time(t.due, true)}
                >
                  {t.due && day(t.due) === day(now)
                    ? local(t.due).slice(-5).replace(':', '.')
                    : t.due
                      ? time(t.due).replace(' WIB', '')
                      : 'Belum terjadwal'}
                </span>
              </div>
            )
          })}
        </div>
      </section>
      {modal === 'new' && (
        <Dialog title="Tambah tugas" close={close}>
          <Form p={{ action: 'task' }} label="Buat tugas" next={close}>
            <Field label="Kegiatan" name="title" required />
            <Field label="Peluang" name="id" options={own.map((r) => [r.id, r.title])} />
            <Field type="datetime-local" name="due" label="Waktu WIB" />
          </Form>
        </Dialog>
      )}
      {selected && (
        <Dialog title="Detail tugas" close={close}>
          <TaskLine task={selected} />
          <small>Penanggung jawab · {byId(d.members, selected.ownerId)?.name}</small>
          <Link to={'board/' + selected.dealId}>Buka peluang</Link>
        </Dialog>
      )}
    </>
  )
}
export function DealTable({ rows }: { rows: Deal[] }) {
  const { d, go } = useCRM()
  if (!rows.length) return <Empty />
  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <th>Perusahaan</th>
            <th>Tahap</th>
            <th>Nilai peluang</th>
            <th>Sales</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const l = byId(d.leads, r.leadId)!,
              owner = byId(d.members, r.ownerId)!
            return (
              <tr key={r.id} data-record onClick={() => go('board/' + r.id)}>
                <td>
                  <a href={'#board/' + r.id}>
                    <Company contactId={l.contactId} />
                  </a>
                </td>
                <td>
                  <Stage stage={r.stage} />
                </td>
                <td>{money(r.final ?? r.price)}</td>
                <td>
                  <span title={owner.name}>
                    <Avatar name={owner.name} size={30} />
                    <span className="sr-only">{owner.name}</span>
                  </span>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
export function Board({ id }: { id: string }) {
  const { d, go, run, busy } = useCRM()
  const [owner, filter] = useState(''),
    [span, set] = useState(7),
    [modal, setModal] = useState(''),
    [q, search] = useState(''),
    [drag, over] = useState('')
  const views = ['Papan', 'Daftar', 'Menang', 'Kalah'],
    routes = ['', 'list', 'results', 'lost']
  if (!routes.includes(id)) return <DealDetail id={id} />
  const tab = views[routes.indexOf(id)]
  const rows = d.deals.filter((x) => !owner || x.ownerId === owner)
  const active = rows.filter((x) => !x.closed)
  const results = rows.filter(
    (x) =>
      x.stage === tab &&
      x.closed &&
      day(x.closed) >= day(plus(d.workspace.now, -1440 * (span - 1))),
  )
  const close = () => {
    setModal('')
    search('')
  }
  const proposals = d.leads.filter(
    (l) =>
      !d.deals.some((x) => x.leadId === l.id) &&
      !byId(d.contacts, l.contactId)?.archived &&
      [l.service, byId(d.contacts, l.contactId)?.name]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase()),
  )
  const moving = byId(active, modal)
  const total = active.reduce((n, r) => n + (r.price || 0), 0)
  return (
    <>
      <Title
        sub={active.length + ' peluang aktif · ' + money(total)}
        actions={
          <>
            {['Menang', 'Kalah'].includes(tab) && <Period span={span} set={set} />}
            {d.me.role === 'Sales' && (
              <button className="btn primary" onClick={() => setModal('new')}>
                <Plus size={18} />
                Buat peluang
              </button>
            )}
          </>
        }
      >
        Pipeline
      </Title>
      <div className="row between boardTools">
        <Tabs
          options={views}
          active={tab}
          set={(s) => go('board' + (s === views[0] ? '' : '/' + routes[views.indexOf(s)]))}
        />
        {d.me.role !== 'Sales' && (
          <select
            aria-label="Pemilik peluang"
            value={owner}
            onChange={(e) => filter(e.target.value)}
          >
            <option value="">Semua pemilik</option>
            {d.members
              .filter((m) => m.role === 'Sales')
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
          </select>
        )}
      </div>
      {tab === 'Papan' ? (
        <div className="kanban">
          {stages.map((stage) => {
            const list = active.filter((r) => r.stage === stage)
            return (
              <section
                key={stage}
                data-stage={stage}
                className={drag === stage ? 'dropping' : ''}
                onDragOver={(e) => {
                  e.preventDefault()
                  over(stage)
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) over('')
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  over('')
                  const row = byId(active, e.dataTransfer.getData('application/x-growthflow'))
                  if (row && row.ownerId === d.me.id && row.stage !== stage && !busy)
                    void run({ action: 'move', id: row.id, stage })
                }}
              >
                <div className="between">
                  <div className="flex smallgap">
                    <Stage stage={stage} />
                    <small>{list.length}</small>
                  </div>
                  <b className="text">
                    {abbreviated(list.reduce((n, x) => n + (x.price || 0), 0))}
                  </b>
                </div>
                {!list.length && <Empty>Belum ada peluang</Empty>}
                {list.map((r) => {
                  const lead = byId(d.leads, r.leadId)!,
                    name = byId(d.members, r.ownerId)!.name,
                    can = d.me.id === r.ownerId
                  const next = d.tasks.find((t) => t.dealId === r.id && !t.done)
                  return (
                    <article
                      key={r.id}
                      draggable={can}
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/x-growthflow', r.id)
                        e.dataTransfer.effectAllowed = 'move'
                      }}
                      onDragEnd={() => over('')}
                      className="card block"
                    >
                      <div className="between">
                        <a className="fill" href={'#board/' + r.id} draggable={false}>
                          <Company contactId={lead.contactId} />
                        </a>
                        {can && (
                          <button
                            className="iconBtn"
                            title="Seret atau pilih tahap"
                            aria-label={'Pindah tahap ' + r.title}
                            onClick={() => setModal(r.id)}
                          >
                            <GripVertical size={17} />
                            <Ellipsis size={14} />
                          </button>
                        )}
                      </div>
                      <a href={'#board/' + r.id} draggable={false}>
                        <p>{lead.service}</p>
                        <strong>{r.price ? money(r.price) : 'Harga belum diisi'}</strong>
                        <small className="next-action">
                          {Math.floor(
                            (Date.parse(d.workspace.now) - Date.parse(r.since)) / 86400000,
                          )}{' '}
                          hari · {next?.title || 'Belum ada tugas'}
                        </small>
                      </a>
                      <div className="between">
                        <small>{lead.source}</small>
                        <span className="flex">
                          <small>{name}</small>
                          <Avatar name={name} size={26} />
                        </span>
                      </div>
                    </article>
                  )
                })}
              </section>
            )
          })}
        </div>
      ) : (
        <section className="card">
          <DealTable rows={tab === 'Daftar' ? active : results} />
        </section>
      )}
      {modal === 'new' && (
        <Dialog title="Pilih prospek" close={close}>
          <Search value={q} set={search} />
          <small>Lengkapi kualifikasi sebelum membuat peluang.</small>
          {!proposals.length && <Empty />}
          {proposals.map((l) => (
            <a key={l.id} className="result between" href={'#leads/' + l.id}>
              {byId(d.contacts, l.contactId)?.name}
              <small>{l.service}</small>
            </a>
          ))}
        </Dialog>
      )}
      {moving && (
        <Dialog title={moving.title} close={close}>
          {stages.map((stage) => (
            <button
              key={stage}
              className="btn"
              disabled={busy || stage === moving.stage}
              onClick={() => void run({ action: 'move', id: modal, stage }, close)}
            >
              {stage}
            </button>
          ))}
          <Link to={'board/' + modal}>Detail peluang</Link>
        </Dialog>
      )}
    </>
  )
}
function Move({ id, stage }: { id: string; stage: string }) {
  const { run } = useCRM()
  return (
    <label>
      Pindah tahap
      <select
        value={stage}
        onChange={(e) => void run({ action: 'move', id, stage: e.target.value })}
      >
        {stages.map((s) => (
          <option key={s}>{s}</option>
        ))}
      </select>
    </label>
  )
}
export function DealDetail({ id }: { id: string }) {
  const { d } = useCRM(),
    r = byId(d.deals, id)
  if (!r)
    return (
      <>
        <Title>Pipeline</Title>
        <Empty>Peluang tidak tersedia untuk identitas ini.</Empty>
      </>
    )
  const mine = r.ownerId === d.me.id && !r.closed,
    l = byId(d.leads, r.leadId)!,
    job = d.jobs.find((j) => j.dealId === id)
  return (
    <>
      <Title>Detail peluang</Title>
      <div className="row between mb-4">
        <Link to={'board' + (r.closed ? (r.stage === 'Kalah' ? '/lost' : '/results') : '')}>
          Kembali ke papan
        </Link>
        <Tag>
          {r.stage} · {byId(d.members, r.ownerId)?.name}
        </Tag>
      </div>
      <div className="grid2">
        <div className="stack">
          <section className="panel">
            <h2>{r.title}</h2>
            <Person id={l.contactId} />
            <div className="amounts">
              {[
                ['Anggaran', l.budget ? money(l.budget) : l.budgetText || '—'],
                ['Penawaran', money(r.price)],
                ['Nilai kontrak', money(r.final)],
              ].map(([label, value]) => (
                <span key={label}>
                  <small>{label}</small>
                  <strong>{value}</strong>
                </span>
              ))}
            </div>
            {r.loss && <p>Alasan kalah · {r.loss}</p>}
            {mine && (
              <>
                {!r.sent && (
                  <Form inline key={r.price} p={{ action: 'price', id }} label="Simpan harga">
                    <Field
                      type="number"
                      name="price"
                      label="Harga penawaran (Rp)"
                      value={r.price}
                      min={1}
                      required
                    />
                  </Form>
                )}
                <Move id={id} stage={r.stage} />
                {r.stage === 'Penawaran' && !r.sent && (
                  <Action primary p={{ action: 'send', id }}>
                    Tandai penawaran dikirim
                  </Action>
                )}
              </>
            )}
            {job && (
              <div className="notice stack">
                <strong>
                  {job.status} · {job.reason || 'Tindak lanjut'}
                </strong>
                <span>
                  Penawaran · {time(r.sent, true)}
                  <br />
                  Jatuh tempo · {time(job.due, true)}
                </span>
                <Link to="auto">Periksa otomasi</Link>
              </div>
            )}
            {mine && (
              <details>
                <summary>Tutup peluang</summary>
                <Form
                  p={{ action: 'won', id }}
                  label="Menang"
                  confirm="Tutup sebagai kontrak menang?"
                >
                  <Field type="number" name="final" label="Nilai akhir (Rp)" required />
                </Form>
                <hr className="my-4" />
                <Form
                  p={{ action: 'lost', id }}
                  label="Kalah"
                  confirm="Tutup sebagai peluang kalah?"
                >
                  <Field name="loss" label="Alasan kalah" required />
                </Form>
              </details>
            )}
          </section>
          <section className="panel">
            <h2>Asal permintaan</h2>
            <LeadInfo id={l.id} />
          </section>
        </div>
        <div className="stack">
          <section className="panel">
            <h2>Agenda peluang</h2>
            {r.promise && <p>Janji · {time(r.promise, true)}</p>}
            {d.tasks
              .filter((t) => t.dealId === id)
              .map((t) => (
                <TaskLine key={t.id} task={t} />
              ))}
            {mine && (
              <>
                <Form inline p={{ action: 'promise', id }} label="Tetapkan janji">
                  <Field name="due" label="Janji pelanggan (WIB)" type="datetime-local" required />
                </Form>
                <details>
                  <summary>Tambah tugas</summary>
                  <Form p={{ action: 'task', id }} label="Buat tugas">
                    <Field name="title" label="Tugas" required />
                    <Field name="due" label="Jadwal (WIB)" type="datetime-local" />
                  </Form>
                </details>
              </>
            )}
          </section>
          <section className="panel">
            <h2>Riwayat tahap</h2>
            {d.history
              .filter((s) => s.dealId === id)
              .map((s) => (
                <div className="row" key={s.id}>
                  <CalendarCheck2 size={16} />
                  {s.stage}
                  <ChevronRight size={14} />
                  <small>{time(s.at, true)}</small>
                </div>
              ))}
          </section>
        </div>
      </div>
    </>
  )
}

import { useState } from 'react'
import { FilePlus2 } from 'lucide-react'
import { Title, Tabs, Stage, Field, Form, Empty, Link, Person, Search, Tag, useCRM } from './core'
import { Permissions } from './people'
import { blank, byId, money, sampleUrl, statuses, time } from '../lib/shared'
export function Qualify({ id }: { id: string }) {
  const { d, go } = useCRM(),
    lead = byId(d.leads, id),
    deal = d.deals.find((x) => x.leadId === id)
  if (!lead) return <small>Prospek ditangani agen lain.</small>
  if (deal) return <Link to={'board/' + deal.id}>Buka peluang · {deal.stage}</Link>
  if (d.me.role !== 'Sales') return <Tag>{lead.status}</Tag>
  return (
    <details>
      <summary>Kualifikasi · Buat peluang</summary>
      <div className="stack">
        <Form
          key={lead.status + lead.need}
          p={{ action: 'qualify', id }}
          label="Simpan kualifikasi"
        >
          <Field name="need" type="area" value={lead.need} label="Kebutuhan" required />
          <Field name="ownerId" label="Pemilik" value={d.me.id} options={[[d.me.id, d.me.name]]} />
          <Field name="status" label="Status prospek" options={[...statuses]} value={lead.status} />
        </Form>
        {lead.status === 'Layak' ? (
          <Form
            p={{ action: 'convert', id }}
            label="Buat peluang"
            next={(result) => go('board/' + result)}
          >
            <Field
              name="title"
              label="Judul peluang"
              value={lead.service + ' · ' + byId(d.contacts, lead.contactId)?.name}
              required
            />
            <Field
              name="next"
              label="Tindakan berikutnya"
              placeholder="Konsultasi proyek"
              required
            />
          </Form>
        ) : (
          <small>Simpan status Layak dan kebutuhan spesifik untuk membuat peluang.</small>
        )}
      </div>
    </details>
  )
}
export function LeadInfo({ id }: { id: string }) {
  const { d } = useCRM(),
    l = byId(d.leads, id)
  if (!l) return <Empty>Prospek ini tidak tersedia untuk peran Anda.</Empty>
  return (
    <div className="stack">
      <Person id={l.contactId} />
      <h3>
        {l.service} · {l.status}
      </h3>
      <p>{l.need}</p>
      <p>
        Anggaran {l.budget ? money(l.budget) : '—'} {l.budgetText && ' (' + l.budgetText + ')'}
        <br />
        Tenggat · {l.deadline || '—'}
      </p>
      <details>
        <summary>
          Formulir · {l.source} / {l.campaign || blank}
        </summary>
        <small>
          Asal iklan simulasi · {time(l.created, true)} · {l.medium || blank}
        </small>
        {Object.entries(JSON.parse(l.original))
          .filter(([k]) => k !== 'key')
          .map(([k, v]) => (
            <div className="line" key={k}>
              {
                (
                  {
                    name: 'Nama',
                    company: 'Perusahaan',
                    email: 'Email',
                    phone: 'Telepon',
                    service: 'Layanan',
                    need: 'Kebutuhan',
                    deadline: 'Tenggat',
                    source: 'Sumber',
                    medium: 'Media',
                    campaign: 'Kampanye',
                    term: 'Kata kunci',
                    content: 'Konten',
                    emailOpt: 'Izin email',
                    waOpt: 'Izin WhatsApp',
                  } as Record<string, string>
                )[k]
              }
              <strong>{typeof v === 'boolean' ? (v ? 'Ya' : 'Tidak') : String(v || blank)}</strong>
            </div>
          ))}
      </details>
      {d.chats
        .filter((c) => c.leadId === id)
        .map((c) => (
          <Link key={c.id} to={'inbox/' + c.id}>
            Percakapan · {c.name}
          </Link>
        ))}
      <Qualify id={id} />
    </div>
  )
}
export function Leads({ id }: { id: string }) {
  const { d } = useCRM(),
    [q, set] = useState('')
  const [status, select] = useState('Semua')
  const rows = d.leads.filter(
    (l) =>
      (status === 'Semua' || l.status === status) &&
      [byId(d.contacts, l.contactId)?.name, l.service, l.source, l.campaign, l.status]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase()),
  )
  return (
    <>
      <Title
        actions={
          d.workspace.id === 'utama' && (
            <a className="btn primary" href={sampleUrl}>
              <FilePlus2 size={17} />
              Formulir Instagram simulasi
            </a>
          )
        }
      >
        Prospek
      </Title>
      {id ? (
        <section className="panel narrow">
          <Link to="leads">Semua prospek</Link>
          <LeadInfo id={id} />
        </section>
      ) : (
        <>
          <Tabs options={['Semua', ...statuses]} active={status} set={select} />
          <section className="card">
            <div className="head row">
              <Search value={q} set={set} placeholder="Cari prospek atau sumber…" />
              <small>{rows.length} prospek</small>
            </div>
            {!rows.length ? (
              <Empty />
            ) : (
              <div className="tablewrap">
                <table>
                  <thead>
                    <tr>
                      {['Kontak', 'Layanan', 'Sumber', 'Status', 'Pemilik', 'Diterima'].map((x) => (
                        <th key={x}>{x}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((l) => (
                      <tr key={l.id}>
                        <td>
                          <Person id={l.contactId} />
                        </td>
                        <td>
                          <Link to={'leads/' + l.id}>{l.service}</Link>
                        </td>
                        <td>
                          {l.source}
                          <small>{l.campaign || blank}</small>
                        </td>
                        <td>
                          <Stage stage={l.status} />
                        </td>
                        <td>{byId(d.members, l.ownerId)?.name || 'Belum ditentukan'}</td>
                        <td>{time(l.created)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}
export function Profile({ id }: { id: string }) {
  const { d } = useCRM(),
    p = byId(d.contacts, id),
    [kind, filter] = useState('')
  if (!p) return <Empty>Kontak tidak ditemukan di ruang ini.</Empty>
  const events = d.events.filter((e) => e.contactId === id),
    visible = events.filter((e) => !kind || e.kind === kind)
  return (
    <div className="grid2">
      <div className="stack">
        <section className="panel">
          <Person id={id} />
          <p>
            {p.email} · {p.phone}
          </p>
          <p>
            Sumber awal · {p.source} / {p.campaign || blank}
            <br />
            Interaksi terakhir · {time(p.lastAt, true)}
          </p>
          {['Sales', 'Admin'].includes(d.me.role) && (
            <Link to={'contacts/edit/' + id}>Edit profil</Link>
          )}
          <Permissions id={id} />
        </section>
        <section className="panel">
          <h2>Prospek dan peluang</h2>
          {d.leads
            .filter((l) => l.contactId === id)
            .map((l) => (
              <div className="stack" key={l.id}>
                <Link to={'leads/' + l.id}>
                  {l.service} · {l.status}
                </Link>
                <Qualify id={l.id} />
                {d.tasks
                  .filter((t) => byId(d.deals, t.dealId)?.leadId === l.id)
                  .map((t) => (
                    <small key={t.id}>
                      {t.title} · {t.done ? 'Selesai' : time(t.due)}
                    </small>
                  ))}
              </div>
            ))}
        </section>
      </div>
      <section className="panel">
        <div className="row between">
          <h2>Linimasa</h2>
          <select aria-label="Jenis riwayat" value={kind} onChange={(e) => filter(e.target.value)}>
            <option value="">Semua jenis</option>
            {[...new Set(events.map((e) => e.kind))].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </div>
        {!visible.length && <Empty />}
        {visible.map((e) => {
          const m = byId(d.messages, e.ref)
          const to = m
            ? 'inbox/' + m.chatId + '/' + m.id
            : e.kind === 'Chat'
              ? 'inbox/' + e.ref
              : ['Prospek', 'Formulir'].includes(e.kind)
                ? 'leads/' + e.ref
                : ['Peluang', 'Otomasi', 'Tugas', 'Email'].includes(e.kind)
                  ? 'board/' + e.ref
                  : ''
          return (
            <div className="event" key={e.id}>
              <small>
                {time(e.at)} · {byId(d.members, e.actorId)?.name || 'Simulasi'}
              </small>
              {to ? <Link to={to}>{e.kind}</Link> : <strong>{e.kind}</strong>}
              <p>{e.body}</p>
            </div>
          )
        })}
      </section>
    </div>
  )
}

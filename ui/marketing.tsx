import { useState } from 'react'
import { byId, stages, time } from '../lib/shared'
import { evaluate, preview } from '../lib/segment'
import { Outbox } from './automation'
import { Plus, ShieldCheck } from 'lucide-react'
import { Title, Stage, Tabs, Action, Empty, Field, Form, Link, Person, Tag, useCRM } from './core'
export function Marketing({ part, id }: { part: string; id: string }) {
  const { d, go } = useCRM(),
    edit = d.me.role === 'Marketing'
  if (d.me.role === 'Sales')
    return (
      <>
        <Title>Kampanye</Title>
        <section className="panel">
          Pilih Marketing untuk menyiapkan kampanye atau Manajer untuk meninjau penerima.
        </section>
      </>
    )
  const segment = part === 'segments'
  const tabs = [
    'Kampanye email',
    'Segmen',
    'Persetujuan',
    'Kotak keluar simulasi (' + d.mails.length + ')',
  ]
  const paths = ['campaign', 'campaign/segments', 'campaign/approval', 'campaign/mail']
  const active =
    part === 'segment' ? 1 : part === 'review' ? 2 : Math.max(0, paths.indexOf('campaign/' + part))
  return (
    <>
      <Title
        actions={
          edit &&
          (segment || !part) && (
            <Link primary to={segment ? 'campaign/segment' : 'campaign/draft'}>
              <Plus size={17} />
              {segment ? 'Buat segmen' : 'Buat kampanye'}
            </Link>
          )
        }
      >
        Kampanye
      </Title>
      <Tabs active={tabs[active]} options={tabs} set={(v) => go(paths[tabs.indexOf(v)])} />
      {part === 'mail' ? (
        <section className="panel">
          <Outbox />
        </section>
      ) : part === 'segment' ? (
        <Segment id={id} />
      ) : part === 'draft' ? (
        <Draft id={id} />
      ) : part === 'review' ? (
        <Review id={id} />
      ) : segment ? (
        <section className="panel">
          {d.segments.length ? (
            d.segments.map((s) => {
              const rows = evaluate(d, s)
              return (
                <div className="line" key={s.id}>
                  <Link to={'campaign/segment/' + s.id}>{s.name}</Link>
                  <span>
                    {rows.length} kandidat · {rows.filter((r) => !r.reason).length} layak
                  </span>
                </div>
              )
            })
          ) : (
            <Empty>Belum ada segmen.</Empty>
          )}
        </section>
      ) : (
        <CampaignTable approval={part === 'approval'} />
      )}
      <p className="footnote flex mt-4">
        <ShieldCheck size={16} />
        Mode demo · Email hanya disimpan di kotak keluar lokal.
      </p>
    </>
  )
}
function CampaignTable({ approval }: { approval: boolean }) {
  const { d } = useCRM()
  const rows = d.campaigns
    .map((c) => ({
      c,
      v: d.editions.find((x) => x.campaignId === c.id && x.number === c.version)!,
    }))
    .filter(({ v }) => !approval || v.status === 'Menunggu persetujuan')
  return (
    <section className="card">
      {!rows.length ? (
        <Empty>
          {approval
            ? 'Belum ada versi yang perlu ditinjau.'
            : 'Belum ada kampanye. Gunakan peran Marketing untuk membuat draf.'}
        </Empty>
      ) : (
        <div className="tablewrap">
          <table>
            <thead>
              <tr>
                {['Kampanye', 'Penerima', 'Versi', 'Status', 'Tindakan'].map((col) => (
                  <th key={col}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ c, v }) => {
                const draft = v.status === 'Draf'
                const count = draft
                  ? evaluate(d, byId(d.segments, v.segmentId)!).filter((r) => !r.reason).length
                  : d.recipients.filter((r) => r.editionId === v.id).length
                return (
                  <tr key={c.id}>
                    <td>
                      <b>{c.name}</b>
                    </td>
                    <td>
                      {count} {draft ? 'layak' : 'diajukan'}
                    </td>
                    <td>v{v.number}</td>
                    <td>
                      <Stage stage={v.status} />
                    </td>
                    <td>
                      <Link to={'campaign/review/' + c.id}>Tinjau</Link>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
function Segment({ id }: { id: string }) {
  const { d, go } = useCRM(),
    s = byId(d.segments, id)
  const list = s ? evaluate(d, s) : []
  return (
    <div className="grid2">
      <section className="panel">
        <h2>{s?.name || 'Segmen baru'}</h2>
        {d.me.role === 'Marketing' ? (
          <Form
            p={{ action: 'segment', id }}
            label="Simpan segmen"
            next={(v) => go('campaign/segment/' + v)}
            confirm={s ? 'Perubahan ini membatalkan persetujuan segmen. Lanjutkan?' : undefined}
          >
            <Field name="name" label="Nama segmen" value={s?.name} required />
            <Field name="service" label="Layanan" value={s?.service} />
            <Field name="source" label="Sumber" value={s?.source} />
            <Field name="campaign" label="Kampanye akuisisi" value={s?.campaign} />
            <Field
              name="stage"
              label="Tahap"
              value={s?.stage}
              options={[['', 'Semua tahap'], ...stages, 'Menang', 'Kalah']}
            />
            <Field
              name="channel"
              label="Izin kanal"
              value={s?.channel}
              options={[['', 'Tanpa filter tambahan'], 'Email', 'WhatsApp']}
            />
            <small>
              Kolom kosong mencakup semua nilai. Promosi email tetap memerlukan izin email.
            </small>
          </Form>
        ) : (
          <p>
            {s?.service} · {s?.campaign} · {s?.stage} · {s?.channel}
          </p>
        )}
      </section>
      <section className="panel">
        <h2>
          {list.length} kandidat · {list.filter((r) => !r.reason).length} layak
        </h2>
        {!list.length && <Empty>Simpan filter untuk melihat kandidat.</Empty>}
        {list.map((r) => (
          <div key={r.contact.id} className="line">
            <Person id={r.contact.id} />
            <Link to={'board/' + r.deal.id}>{r.deal.title}</Link>
            <Tag tone={r.reason ? 'amber' : ''}>{r.reason || 'Layak'}</Tag>
          </div>
        ))}
      </section>
    </div>
  )
}
function Draft({ id }: { id: string }) {
  const { d, go } = useCRM(),
    c = byId(d.campaigns, id),
    v = d.editions.find((e) => e.campaignId === id && e.number === c?.version),
    [example, fill] = useState(false)
  if (d.me.role !== 'Marketing') return <Empty>Hanya Marketing yang dapat menulis draf.</Empty>
  return (
    <section className="panel narrow">
      <h2>Draf email simulasi</h2>
      <button className="btn" onClick={() => fill(!example)}>
        Isi contoh portofolio Rani
      </button>
      <Form
        key={String(example)}
        p={{ action: 'draft', id }}
        label="Simpan draf"
        next={(v) => go('campaign/review/' + v)}
      >
        <Field
          name="name"
          label="Nama kampanye"
          value={example ? 'Portofolio Rani' : c?.name}
          required
        />
        <Field
          name="segmentId"
          label="Segmen"
          value={example ? 'rani' : v?.segmentId}
          options={d.segments.map((s) => [s.id, s.name])}
        />
        <Field
          name="subject"
          label="Subjek"
          value={example ? 'Contoh {{layanan}} untuk {{nama}}' : v?.subject}
          required
        />
        <Field
          name="body"
          type="area"
          label="Isi email"
          value={
            example
              ? 'Halo {{nama}}, berikut contoh {{layanan}} dari tim Studio Akar. Apakah Anda ingin mendiskusikannya?'
              : v?.body
          }
          required
          hint="Variabel yang tersedia · {{nama}} dan {{layanan}}"
        />
        {c && <small>Menyimpan versi baru menghentikan penggunaan versi sebelumnya.</small>}
      </Form>
    </section>
  )
}
function Review({ id }: { id: string }) {
  const { d } = useCRM(),
    c = byId(d.campaigns, id),
    v = d.editions.find((e) => e.campaignId === id && e.number === c?.version)
  if (!v || !c) return <Empty />
  const s = byId(d.segments, v.segmentId)!,
    rows = evaluate(d, s)
  const recipients =
    v.status === 'Draf'
      ? rows
          .filter((r) => !r.reason)
          .map((r) => ({
            contactId: r.contact.id,
            dealId: r.deal.id,
            ...preview(v, r.contact, r.lead),
          }))
      : d.recipients.filter((r) => r.editionId === v.id)
  return (
    <div className="grid2">
      <section className="panel">
        <h2>
          {c.name} · v{v.number}
        </h2>
        <div>
          <Stage stage={v.status} />
        </div>
        <Link to={'campaign/segment/' + s.id}>{s.name}</Link>
        <strong>{v.subject}</strong>
        <p>{v.body}</p>
        {v.reason && <p>{v.reason}</p>}
        {v.reviewed && (
          <small>
            {byId(d.members, v.reviewerId)?.name} · {time(v.reviewed, true)}
          </small>
        )}
        {d.me.role === 'Marketing' && (
          <>
            <Link to={'campaign/draft/' + id}>Edit sebagai versi baru</Link>
            {v.status === 'Draf' && (
              <Action primary p={{ action: 'propose', id: v.id }}>
                Ajukan persetujuan
              </Action>
            )}
          </>
        )}
        {d.me.role === 'Manajer' && v.status === 'Menunggu persetujuan' && (
          <>
            <Action primary p={{ action: 'approve', id: v.id }}>
              Setujui kampanye
            </Action>
            <Form
              p={{ action: 'reject', id: v.id }}
              label="Tolak kampanye"
              confirm="Tolak versi ini?"
            >
              <Field name="reason" label="Alasan penolakan" required />
            </Form>
          </>
        )}
        {v.status === 'Disetujui' && <Link to="auto">Lihat jadwal tindak lanjut</Link>}
        <small>
          Hanya peluang dengan penawaran terkirim yang memiliki jadwal. Penambahan penerima
          memerlukan versi baru.
        </small>
      </section>
      <section className="panel">
        <h2>Pratinjau · {recipients.length} penerima</h2>
        {recipients.map((r) => (
          <div className="stack" key={r.contactId}>
            <Person id={r.contactId} />
            <Link to={'board/' + r.dealId}>{byId(d.deals, r.dealId)?.title}</Link>
            <small>
              {r.email} · {rows.find((x) => x.deal.id === r.dealId)?.reason ?? 'Di luar segmen'}
            </small>
            <strong>{r.subject}</strong>
            <p>{r.body}</p>
            <hr />
          </div>
        ))}
      </section>
    </div>
  )
}

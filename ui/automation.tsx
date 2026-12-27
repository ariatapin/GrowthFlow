import { byId, time } from '../lib/shared'
import { Send, Clock3, ListChecks, MailCheck } from 'lucide-react'
import { Title, Tabs, Action, Empty, Link, Person, Tag, useCRM } from './core'
export function TimeControls() {
  return (
    <div className="row">
      {[
        ['minute', '+1 menit'],
        ['day', '+1 hari kerja'],
        ['before', '1 menit sebelum jadwal'],
        ['next', 'Ke jadwal berikutnya'],
        ['process', 'Proses jatuh tempo'],
      ].map(([step, label]) => (
        <Action key={step} primary={step === 'process'} p={{ action: 'advance', step }}>
          {label}
        </Action>
      ))}
    </div>
  )
}
export function Automation({ tab }: { tab: string }) {
  const { d, go } = useCRM()
  const mailbox = tab === 'mail'
  return (
    <>
      <Title>Otomasi</Title>
      <section className="panel">
        <h2>Tindak lanjut penawaran</h2>
        <div className="flow">
          {(
            [
              [Send, 'Penawaran dikirim', 'Sales menandai pengiriman di Pipeline.'],
              [Clock3, 'Tunggu 2 hari kerja', 'Gunakan jam yang sama dalam WIB.'],
              [ListChecks, 'Periksa syarat', 'Cek balasan, janji, izin dan persetujuan.'],
              [MailCheck, 'Email simulasi', 'Masuk kotak keluar atau berhenti dengan alasan.'],
            ] as const
          ).map(([Icon, label, description]) => (
            <div key={label}>
              <Icon size={22} color="var(--t)" />
              <h3>{label}</h3>
              <small>{description}</small>
            </div>
          ))}
        </div>
        <hr />
        <h2>Jam virtual · {time(d.workspace.now, true)}</h2>
        <p>
          Tindak lanjut dua hari kerja setelah penawaran, pada jam WIB yang sama. Lompatan juga
          mempertimbangkan janji pelanggan.
        </p>
        <TimeControls />
      </section>
      <section className="panel">
        <Tabs
          options={[
            'Keputusan otomasi (' + d.jobs.length + ')',
            'Kotak keluar simulasi (' + d.mails.length + ')',
          ]}
          active={
            mailbox
              ? 'Kotak keluar simulasi (' + d.mails.length + ')'
              : 'Keputusan otomasi (' + d.jobs.length + ')'
          }
          set={(v) => go(v.startsWith('Kotak') ? 'auto/mail' : 'auto')}
        />
        {mailbox ? (
          <Outbox />
        ) : d.jobs.length ? (
          d.jobs.map((j) => {
            const deal = byId(d.deals, j.dealId)!,
              v = byId(d.editions, j.editionId)
            return (
              <div className="line" key={j.id}>
                <div>
                  <Link to={'board/' + deal.id}>{deal.title}</Link>
                  <small>Jatuh tempo · {time(j.due, true)}</small>
                  {v && (
                    <Link to={'campaign/review/' + v.campaignId}>
                      {byId(d.campaigns, v.campaignId)?.name} · v{v.number}
                    </Link>
                  )}
                </div>
                <div>
                  <Tag tone={j.status === 'Terkirim' ? '' : 'amber'}>{j.status}</Tag>
                  <p>{j.reason || 'Menunggu jatuh tempo'}</p>
                  {j.decided && <small>{time(j.decided, true)}</small>}
                </div>
              </div>
            )
          })
        ) : (
          <Empty>Tandai penawaran dikirim di Pipeline untuk memulai jadwal.</Empty>
        )}
      </section>
    </>
  )
}
export function Outbox() {
  const { d } = useCRM()
  return d.mails.length ? (
    d.mails.map((m) => (
      <div className="stack" key={m.id}>
        <Person id={m.contactId} />
        <strong>{m.subject}</strong>
        <small>
          {m.address} · {time(m.at, true)} · Email simulasi
        </small>
        <p>{m.body}</p>
      </div>
    ))
  ) : (
    <Empty>Belum ada email simulasi.</Empty>
  )
}

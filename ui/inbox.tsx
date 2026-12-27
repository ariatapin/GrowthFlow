import { useEffect, useState } from 'react'
import { ArrowLeft, ContactRound, Plus, Sparkles, Users } from 'lucide-react'
import {
  Dialog,
  Title,
  Stage,
  Action,
  Avatar,
  Empty,
  Field,
  Form,
  Link,
  Person,
  Search,
  Tag,
  Tabs,
  useCRM,
} from './core'
import { byId, day, money, time } from '../lib/shared'
import { facts, labels } from '../lib/analysis'
import { Qualify } from './leads'
const opening =
  'Kami perlu katalog web sebelum 15 Februari 2027. Anggaran sekitar 15 juta. Bisa kirim contoh?'
const reply = 'Bisa kita bahas Jumat jam 10 pagi?'
function Customer({ id, close }: { id: string; close?: () => void }) {
  const { d, go } = useCRM(),
    chat = byId(d.chats, id),
    [example, fill] = useState(false)
  const messages = d.messages.filter((m) => m.chatId === id && m.kind !== 'Catatan')
  const last = messages.filter((m) => m.kind === 'Masuk').at(-1)
  return (
    <div className="stack">
      {chat && (
        <details>
          <summary>Tampilan pelanggan</summary>
          {messages.map((m) => (
            <p key={m.id}>
              {m.kind} · {m.body}
            </p>
          ))}
        </details>
      )}
      <button className="btn" onClick={() => fill(!example)}>
        {example ? 'Kosongkan' : chat ? 'Isi balasan Jumat' : 'Isi pesan Rani'}
      </button>
      <Form
        key={String(example)}
        p={{ action: 'incoming', id, name: chat?.name }}
        transform={(f) => ({ ...f, external: crypto.randomUUID() })}
        label="Kirim pesan pelanggan"
        next={(v) => {
          close?.()
          go('inbox/' + v)
        }}
      >
        {!chat && (
          <Field name="name" label="Nama pengirim" value={example ? 'Rani' : ''} required />
        )}
        <Field
          name="body"
          type="area"
          label="Pesan masuk"
          value={example ? (chat ? reply : opening) : ''}
          required
        />
      </Form>
      {last && chat && (
        <Action
          p={{ action: 'incoming', id, name: chat.name, external: last.external, body: last.body }}
        >
          Putar ulang ID pesan terakhir
        </Action>
      )}
    </div>
  )
}
function Review({ id, leadId }: { id: string; leadId: string }) {
  const { d } = useCRM()
  return (
    <div className="stack">
      <div className="mintBox stack">
        <h3 className="flex">
          <Sparkles size={17} />
          AI simulasi
        </h3>
        <p>Temukan kebutuhan dan anggaran dengan aturan lokal.</p>
        <Action primary p={{ action: 'analyze', id }}>
          Analisis pesan
        </Action>
      </div>
      {facts.map((field) => {
        const s = d.suggestions.find((s) => s.leadId === leadId && s.field === field),
          p = { action: 'review', field, id }
        return (
          <div key={field} className="miniBox stack fact">
            <strong>{labels[field]}</strong> · {s?.decision || 'Manual'}
            <p>{s?.value || '—'}</p>
            {s?.messageId && <Link to={'inbox/' + id + '/' + s.messageId}>“{s.quote}”</Link>}
            {!s?.value && (
              <small>
                {field === 'service'
                  ? 'Layanan apa yang dibutuhkan?'
                  : field === 'deadline'
                    ? 'Kapan harus selesai?'
                    : 'Berapa kisaran anggarannya?'}
              </small>
            )}
            {s?.confirmed && <Tag>Dikonfirmasi · {s.confirmed}</Tag>}
            <div className="row">
              {s?.value && (
                <Action p={{ ...p, decision: 'Terima', value: '' }}>
                  Terima {labels[field].toLowerCase()}
                </Action>
              )}
              {s && <Action p={{ ...p, decision: 'Tolak', value: '' }}>Tolak</Action>}
            </div>
            <details>
              <summary>Koreksi / isi manual</summary>
              <Form p={{ ...p, decision: 'Koreksi' }} label="Simpan koreksi">
                <Field name="value" label={labels[field]} value={s?.confirmed || s?.value} />
              </Form>
            </details>
          </div>
        )
      })}
    </div>
  )
}
export function InboxView({ id: route, focus }: { id: string; focus: string }) {
  const { d } = useCRM(),
    [manage, open] = useState(false),
    [q, set] = useState(''),
    [tab, select] = useState(['Baru', 'Ditangani', 'Selesai'].includes(focus) ? focus : 'Semua'),
    [customer, show] = useState(false),
    [leadId, choose] = useState(''),
    [kind, toggle] = useState('Balasan')
  const items = [...d.chats]
    .sort((a, b) => Number(b.status === 'Baru') - Number(a.status === 'Baru'))
    .filter(
      (c) =>
        (tab === 'Semua' || c.status === tab) &&
        [c.name, ...d.messages.filter((m) => m.chatId === c.id).map((m) => m.body)]
          .join(' ')
          .toLowerCase()
          .includes(q.toLowerCase()),
    )
  const chat = route ? byId(d.chats, route) : items[0],
    id = chat?.id || '',
    lead = byId(d.leads, chat?.leadId),
    messages = d.messages.filter((m) => m.chatId === id)
  const mine = chat?.agentId === d.me.id && chat?.status === 'Ditangani',
    sales = d.me.role === 'Sales',
    l = byId(d.leads, leadId),
    agents = d.members.filter((m) => m.role === 'Sales' && m.active && m.demo && m.id !== d.me.id)
  useEffect(() => {
    if (focus) document.getElementById(focus)?.scrollIntoView({ block: 'center' })
    else {
      const pane = document.querySelector('.messages')
      if (pane) pane.scrollTop = pane.scrollHeight
    }
  }, [id, focus, messages.length])
  if (route === 'new')
    return (
      <>
        <Title>Simulasi pesan masuk</Title>
        <section className="panel narrow">
          <Link to="inbox">Kembali ke kotak masuk</Link>
          <Customer id="" />
        </section>
      </>
    )
  return (
    <>
      <Title
        actions={
          <a className="btn" href="#inbox/new">
            <Plus size={17} /> Simulasi pesan masuk
          </a>
        }
      >
        Kotak masuk
      </Title>
      <div
        className={
          'card chatGrid ' + (route ? 'mode1 ' : '') + (focus === 'profile' ? 'infoOpen' : '')
        }
      >
        <section className="peers">
          <div className="indent">
            <Search value={q} set={set} placeholder="Cari percakapan…" />
            <Tabs
              active={tab}
              options={['Semua', 'Baru', 'Ditangani', 'Selesai']}
              set={(v) => {
                select(v)
                if (route) location.hash = 'inbox//' + v
              }}
            />
          </div>
          {!items.length && <Empty>Antrean ini kosong.</Empty>}
          {items.map((c) => {
            const m = d.messages.filter((x) => x.chatId === c.id).at(-1)
            return (
              <a
                key={c.id}
                href={'#inbox/' + c.id}
                className={'peer chatItem ' + (c.id === id ? 'sel' : '')}
              >
                <Avatar name={c.name} />
                <span className="fill">
                  <span className="between">
                    <b className="ell">{c.name}</b>
                    <small>
                      {m && day(m.at) === day(d.workspace.now)
                        ? time(m.at).slice(-9, -4)
                        : time(m?.at).split(',')[0]}
                    </small>
                  </span>
                  <span className="flex">
                    <small className="fill ell">{m?.body}</small>
                    {c.status === 'Baru' && <i className="dot" aria-label="Baru" />}
                  </span>
                </span>
              </a>
            )
          })}
        </section>
        {chat ? (
          <>
            <section className="chatmain">
              <div className="chatbar flex">
                <a className="iconBtn mobile" aria-label="Kembali" href="#inbox">
                  <ArrowLeft size={18} />
                </a>
                <Avatar name={chat.name} />
                <div className="fill">
                  <b className="ell bold14">{chat.name}</b>
                  <small>WhatsApp · simulasi</small>
                </div>
                {mine && (
                  <button
                    className="iconBtn"
                    onClick={() => open(true)}
                    aria-label="Kelola chat"
                    title="Kelola chat"
                  >
                    <Users size={18} />
                  </button>
                )}
                <a
                  className="iconBtn showProfile"
                  aria-label="Panel profil"
                  href={'#inbox/' + id + '/profile'}
                >
                  <ContactRound size={18} />
                </a>
              </div>
              {manage && (
                <Dialog title="Kelola chat" close={() => open(false)}>
                  {agents.length > 0 && (
                    <Form
                      next={() => {
                        open(false)
                        select('Semua')
                      }}
                      p={{ action: 'assign', id }}
                      label="Alihkan"
                    >
                      <Field
                        name="agentId"
                        label="Agen baru"
                        options={agents.map((a) => [a.id, a.name])}
                      />
                    </Form>
                  )}
                  <Action
                    p={{ action: 'finish', id }}
                    next={() => {
                      open(false)
                      select('Semua')
                    }}
                    confirm="Selesaikan chat ini?"
                  >
                    Selesaikan chat
                  </Action>
                </Dialog>
              )}
              <div className="messages bubbles">
                <div className="midBadge">
                  <span className="tag gray">
                    {chat.status} · {byId(d.members, chat.agentId)?.name || 'Agen belum ditugaskan'}
                  </span>
                </div>
                {messages.map((m) => (
                  <div
                    key={m.id}
                    id={m.id}
                    className={
                      'bubble ' +
                      (m.kind === 'Balasan' ? 'mine' : m.kind) +
                      (m.id === focus ? ' focus' : '')
                    }
                  >
                    {m.kind === 'Catatan' && (
                      <b>
                        Catatan internal
                        <br />
                      </b>
                    )}
                    {m.body}
                    <small>{time(m.at)}</small>
                  </div>
                ))}
              </div>
              <div className="chatFoot">
                {sales && chat.status === 'Baru' && (
                  <Action
                    primary
                    p={{ action: 'claim', id }}
                    next={() => {
                      if (!route) location.hash = 'inbox/' + id
                      select('Semua')
                    }}
                  >
                    Ambil chat
                  </Action>
                )}
                {mine && (
                  <>
                    <Tabs options={['Balasan', 'Catatan']} active={kind} set={toggle} />
                    <Form
                      key={id + kind}
                      inline
                      p={{ action: 'say', id, kind }}
                      label={kind === 'Balasan' ? 'Kirim balasan simulasi' : 'Tambah catatan'}
                    >
                      <Field
                        label={kind === 'Balasan' ? 'Balasan layanan' : 'Catatan internal'}
                        placeholder={
                          kind === 'Balasan' ? 'Tulis balasan simulasi…' : 'Hanya untuk tim…'
                        }
                        name="body"
                        required
                      />
                    </Form>
                  </>
                )}
                <button className="link" onClick={() => show(true)}>
                  Simulasikan balasan pelanggan
                </button>
              </div>
              {customer && (
                <Dialog title="Simulasi pelanggan" close={() => show(false)}>
                  <Customer id={id} close={() => show(false)} />
                </Dialog>
              )}
            </section>
            <section id="profile" className="chatinfo stack" key={id}>
              <a className="link showProfile" href={'#inbox/' + id}>
                Kembali ke chat
              </a>
              <div className="between">
                <h2>Profil pelanggan</h2>
                <ContactRound size={18} />
              </div>
              {lead && (
                <>
                  <div>
                    <Stage
                      stage={d.deals.find((x) => x.leadId === lead.id)?.stage || lead.status}
                    />
                  </div>
                  <div className="lines stack">
                    {Object.entries({
                      Layanan: lead.service,
                      Sumber: lead.source,
                      'Penanggung jawab': byId(d.members, lead.ownerId)?.name || 'Belum ditentukan',
                      Anggaran: money(lead.budget),
                      Tenggat: lead.deadline || 'Belum ditentukan',
                    }).map(([label, value]) => (
                      <div key={label}>
                        <small>{label}</small>
                        <b>{value}</b>
                      </div>
                    ))}
                  </div>
                </>
              )}
              {chat.contactId && <Person id={chat.contactId} />}
              {!chat.leadId && mine && (
                <>
                  <Field
                    label="Kontak dan prospek"
                    name="leadId"
                    options={[
                      ['', 'Pilih permintaan'],
                      ...d.leads.map(
                        (l) =>
                          [
                            l.id,
                            byId(d.contacts, l.contactId)?.name +
                              ' · ' +
                              l.service +
                              ' · ' +
                              l.campaign,
                          ] as [string, string],
                      ),
                    ]}
                    onChange={(e) => choose(e.target.value)}
                  />
                  {l && (
                    <>
                      <Person id={l.contactId} />
                      <Action
                        primary
                        p={{ action: 'link', id, leadId, contactId: l.contactId }}
                        confirm="Konfirmasi tautan ke profil dan permintaan ini?"
                      >
                        Tautkan profil
                      </Action>
                    </>
                  )}
                </>
              )}
              {chat.leadId ? (
                <>
                  {mine && byId(d.leads, chat.leadId) && <Review id={id} leadId={chat.leadId} />}
                  <Qualify id={chat.leadId} />
                </>
              ) : (
                !mine && <small>Agen yang menangani chat dapat menautkan profil.</small>
              )}
            </section>
          </>
        ) : (
          <Empty>Pilih percakapan untuk membaca pesan.</Empty>
        )}
      </div>
    </>
  )
}

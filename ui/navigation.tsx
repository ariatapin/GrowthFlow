import { Fragment, useEffect, useState, type ReactNode } from 'react'
import {
  LayoutDashboard,
  Inbox,
  CalendarDays,
  UsersRound,
  Target,
  Columns3,
  Megaphone,
  Workflow,
  Settings,
  PanelLeft,
  Search,
  Clock3,
  Bell,
  ChevronDown,
  ChevronsUpDown,
  Building2,
  BriefcaseBusiness,
  CircleCheck,
  ArrowUpRight,
  Check,
} from 'lucide-react'
import { Avatar, Dialog, Logo, useCRM, Empty } from './core'
import { byId, local, time } from '../lib/shared'
import { TimeControls } from './automation'
import { rights } from './people'

export const nav = [
  ['home', 'Ringkasan', LayoutDashboard],
  ['inbox', 'Kotak masuk', Inbox],
  ['agenda', 'Agenda', CalendarDays],
  ['contacts', 'Kontak', UsersRound],
  ['leads', 'Prospek', Target],
  ['board', 'Pipeline', Columns3],
  ['campaign', 'Kampanye', Megaphone],
  ['auto', 'Otomasi', Workflow],
  ['settings', 'Pengaturan demo', Settings],
] as const
type Overlay = 'search' | 'clock' | 'users' | 'alerts' | ''
function Finder({ close }: { close: () => void }) {
  const { d } = useCRM(),
    [q, set] = useState('')
  const term = q.trim().toLocaleLowerCase('id-ID')
  const rows = [
    ...nav.map(([to, label, Icon]) => ({ to, label, sub: 'Halaman', Icon })),
    ...d.contacts
      .filter((c) => !c.archived)
      .map((c) => ({
        to: 'profile/' + c.id,
        label: c.name,
        sub: byId(d.companies, c.companyId)?.name || c.email,
        Icon: UsersRound,
      })),
    ...d.deals.map((r) => ({
      to: 'board/' + r.id,
      label: r.title,
      sub: 'Peluang · ' + r.stage,
      Icon: BriefcaseBusiness,
    })),
    ...d.tasks
      .filter((t) => !t.done)
      .map((t) => ({
        to: 'board/' + t.dealId,
        label: t.title,
        sub: 'Tugas · ' + byId(d.deals, t.dealId)?.title,
        Icon: CircleCheck,
      })),
    ...d.leads.map((l) => ({
      to: 'leads/' + l.id,
      label: l.service + ' · ' + byId(d.contacts, l.contactId)?.name,
      sub: 'Prospek · ' + l.campaign,
      Icon: Target,
    })),
  ]
    .filter((r) => (r.label + ' ' + r.sub).toLocaleLowerCase('id-ID').includes(term))
    .slice(0, 24)
  return (
    <Dialog title="Pencarian" close={close}>
      <input
        type="search"
        data-initial-focus
        aria-label="Pencarian global"
        placeholder="Cari halaman, kontak, peluang, atau tugas..."
        value={q}
        onChange={(e) => set(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && rows.length) {
            close()
            location.hash = rows[0].to
          }
        }}
      />
      <div>
        {!rows.length && <Empty>Hasil tidak ditemukan.</Empty>}
        {rows.map(({ label, to, sub, Icon }, i) => (
          <a className="result flex" href={'#' + to} onClick={close} key={i}>
            <Icon size={18} />
            <span>
              {label}
              <small>{sub}</small>
            </span>
          </a>
        ))}
      </div>
    </Dialog>
  )
}
export function Navigation({ page, children }: { page: string; children: ReactNode }) {
  const { d, run, go, busy } = useCRM()
  const [open, setOpen] = useState(false),
    [compact, collapse] = useState(false),
    [overlay, show] = useState<Overlay>(''),
    [read, setRead] = useState('')
  const close = () => show('')
  const { workspace, me } = d
  const pending = d.chats.filter((c) => c.status === 'Baru')
  const alerts = [
    ...pending.map((c) => ({
      to: 'inbox/' + c.id,
      label: c.name,
      sub: 'Pesan baru · WhatsApp simulasi',
    })),
    ...d.tasks
      .filter((t) => !t.done && t.due && t.due <= workspace.now)
      .map((t) => ({ to: 'board/' + t.dealId, label: t.title, sub: 'Agenda · ' + time(t.due) })),
    ...d.editions
      .filter(
        (v) =>
          v.status === 'Menunggu persetujuan' &&
          byId(d.campaigns, v.campaignId)?.version === v.number,
      )
      .map((v) => ({
        to: 'campaign/review/' + v.campaignId,
        label: byId(d.campaigns, v.campaignId)!.name,
        sub: v.status,
      })),
  ]
  const fingerprint = JSON.stringify(alerts)
  useEffect(() => {
    const keys = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
      if (
        (e.ctrlKey || e.metaKey) &&
        e.key.toLowerCase() === 'k' &&
        !document.querySelector('dialog[open]')
      ) {
        e.preventDefault()
        setOpen(false)
        show('search')
      }
    }
    const clear = () => {
      setOpen(false)
      show('')
    }
    window.addEventListener('keydown', keys)
    window.addEventListener('hashchange', clear)
    return () => {
      window.removeEventListener('keydown', keys)
      window.removeEventListener('hashchange', clear)
    }
  }, [])
  const users = () => {
    setOpen(false)
    show('users')
  }
  const menu = (entry: (typeof nav)[number]) => {
    const [key, label, Icon] = entry
    const current = key === page || (key === 'contacts' && page === 'profile')
    return (
      <a
        href={'#' + key}
        aria-label={label}
        key={key}
        title={label}
        onClick={() => setOpen(false)}
        className={'rail-link ' + (current ? 'on' : '')}
        aria-current={current ? 'page' : undefined}
      >
        <Icon strokeWidth={1.8} size={18} />
        {label}
        {key === 'inbox' && pending.length > 0 && <b className="count">{pending.length}</b>}
      </a>
    )
  }
  const date = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(new Date(workspace.now))
  return (
    <div className={(open ? 'open ' : '') + (compact ? 'collapsed' : '')}>
      <aside className="rail">
        <a href="#home" aria-label="GrowthFlow" onClick={() => setOpen(false)}>
          <Logo />
        </a>
        <button
          className="work"
          onClick={users}
          aria-label="Pilih ruang kerja"
          title="Pilih ruang kerja"
        >
          <span className="av">
            <Building2 size={17} />
          </span>
          <span className="fill ell">{workspace.name}</span>
          <ChevronsUpDown size={16} />
        </button>
        <nav aria-label="Navigasi utama">
          <div className="links">
            {nav.slice(0, -1).map((item, i) => (
              <Fragment key={item[0]}>
                {i % 3 === 0 && (
                  <div className="section">{['UTAMA', 'PENJUALAN', 'PEMASARAN'][i / 3]}</div>
                )}
                {menu(item)}
              </Fragment>
            ))}
          </div>
          <div className="railspace">
            <svg className="waves" aria-hidden="true" viewBox="0 0 256 125" fill="none">
              {Array.from({ length: 24 }, (_, i) => (
                <path
                  key={i}
                  d={
                    'M-6 ' +
                    (45 + i * 3) +
                    ' C 99 ' +
                    (218 - i * 4) +
                    ' 142 ' +
                    (3 + i * 4) +
                    ' 270 ' +
                    (3 + i * 3)
                  }
                  stroke="#45af95"
                  strokeOpacity=".48"
                  strokeWidth=".85"
                />
              ))}
            </svg>
          </div>
          <div className="rail-bottom">{menu(nav[8])}</div>
        </nav>
        <button
          className="user"
          onClick={users}
          title={me.name + ' · ' + me.role}
          aria-label="Identitas demo"
        >
          <Avatar name={me.name} size={38} />
          <span className="fill ell">
            <b>{me.name}</b>
            <small>{me.role}</small>
          </span>
          <ChevronDown size={16} />
        </button>
      </aside>
      {open && (
        <button className="shade" aria-label="Tutup navigasi" onClick={() => setOpen(false)} />
      )}
      <div className="shell">
        <header className="bar">
          <button
            aria-label="Buka navigasi"
            className="iconBtn"
            title="Menu navigasi"
            onClick={() => (window.innerWidth <= 1000 ? setOpen(!open) : collapse(!compact))}
          >
            <PanelLeft size={18} />
          </button>
          <i className="vline desk" />
          <button className="search" aria-label="Cari" onClick={() => show('search')}>
            <Search size={19} />
            <span className="desk">Cari kontak, peluang, tugas...</span>
            <kbd>Ctrl K</kbd>
          </button>
          <div className="tools">
            <a className="pill" href="#settings">
              <i className="dot" />
              Mode demo
            </a>
            <button
              className="clock"
              onClick={() => show('clock')}
              aria-label={'Waktu virtual · ' + time(workspace.now, true)}
              title={time(workspace.now, true)}
            >
              <Clock3 size={16} />
              <span className="desk">{date} ·</span>
              {local(workspace.now).slice(-5).replace(':', '.')} WIB
              <ChevronDown size={15} />
            </button>
            <i className="vline desk" />
            <button
              className={'iconBtn ' + (alerts.length && read !== fingerprint ? 'notification' : '')}
              onClick={() => {
                show('alerts')
                setRead(fingerprint)
              }}
              aria-label="Notifikasi"
            >
              <Bell size={18} />
            </button>
          </div>
        </header>
        {children}
      </div>
      {overlay === 'search' && <Finder close={close} />}
      {overlay === 'alerts' && (
        <Dialog title="Notifikasi" close={close}>
          {!alerts.length && <Empty>Belum ada notifikasi.</Empty>}
          {alerts.map((item, i) => (
            <a className="result between" key={i} href={'#' + item.to} onClick={close}>
              <span>
                {item.label}
                <small>{item.sub}</small>
              </span>
              <ArrowUpRight size={16} />
            </a>
          ))}
        </Dialog>
      )}
      {overlay === 'clock' && (
        <Dialog title="Waktu virtual" close={close}>
          <div className="mintBox">
            <small>Asia/Jakarta · Mode demo</small>
            <strong>{time(workspace.now, true)}</strong>
          </div>
          <TimeControls />
          <a className="link" onClick={close} href="#auto">
            Buka otomasi
          </a>
        </Dialog>
      )}
      {overlay === 'users' && (
        <Dialog title="Pilih anggota demo" close={close}>
          <p className="muted text">Pergantian identitas hanya untuk demonstrasi lokal.</p>
          {d.identities.map((m) => (
            <button
              className="roleBtn between"
              key={m.id}
              disabled={busy}
              title={rights[m.role]}
              aria-pressed={m.id === me.id}
              onClick={() => {
                void run({ action: 'switch', id: m.id }, () => {
                  close()
                  if (m.workspace.name !== workspace.name) go('home')
                })
              }}
            >
              <Avatar name={m.name} />
              <span className="fill">
                <b>{m.name}</b>
                <small>
                  {m.role} · {m.workspace.name}
                </small>
              </span>
              {me.id === m.id && <Check size={18} />}
            </button>
          ))}
        </Dialog>
      )}
    </div>
  )
}

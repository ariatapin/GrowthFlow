import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import {
  CircleCheck,
  Inbox,
  Clock3,
  Search as Lens,
  X,
  Layers3,
  Boxes,
  Sun,
  Building2,
  Zap,
  Landmark,
} from 'lucide-react'
import type { Data } from '../server/state'
import { byId, time } from '../lib/shared'
export type Payload = Record<string, unknown>
export type Go = (s: string) => void
export type Run = (p: Payload, next?: string | ((id?: string) => void)) => Promise<void>
export const Context = createContext<{
  d: Data
  run: Run
  go: Go
  busy: boolean
  fields: Record<string, string>
  error: string
}>({} as never)
export const useCRM = () => useContext(Context)
export async function post(p: Payload) {
  const res = await fetch('/api', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(p),
  })
  return res.json()
}
export function Logo() {
  return (
    <strong className="logo">
      <svg aria-hidden="true" viewBox="0 0 38 38" fill="none">
        <path d="M2 28V16Q2 13 5 13H11V30Q11 33 8 33H5Q2 33 2 30Z" fill="#63c8ae" />
        <path d="M14 22V10Q14 7 17 7H23V26Q23 29 20 29H14Z" fill="#87e7c6" />
        <path d="M26 23V4Q26 1 29 1H35V19Q35 23 32 23Z" fill="#b6f4cf" />
      </svg>
      GrowthFlow
    </strong>
  )
}
export function Clock({ now }: { now: string }) {
  return (
    <div className="flex items-center gap-3 clock">
      <span className="mode pill">
        <i className="dot" /> Mode demo
      </span>
      <span className="flex">
        <Clock3 size={15} /> {time(now, true)}
      </span>
    </div>
  )
}
function indexOfName(name: string) {
  return Array.from(name).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 99991, 0)
}
// Keep the preview's portraits stable across the inbox, tables and identity picker.
const portraits = new Map<string, number>([
  ['Dinda Maharani', 1],
  ['Reza Aditya', 2],
  ['Siti Aisyah', 3],
  ['Fajar Nugroho', 4],
  ['Budi Santoso', 5],
  ['Maya Kusuma', 6],
  ['Nara Putri', 3],
  ['Sari Ayu', 1],
  ['Reza Adi', 7],
  ['Adi Bima', 0],
  ['Dina Arum', 6],
  ['Rani', 8],
  ['Gita Ratih', 1],
  ['Ardi Rizal', 2],
  ['Maya Ningrum', 3],
  ['Lia Sastra', 6],
  ['Sinta Dara', 8],
  ['Beni Raka', 5],
])
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const index = portraits.get(name) ?? indexOfName(name) % 9
  const stops = [0.4, 50, 99.6]
  return (
    <span
      className="face has"
      aria-hidden="true"
      style={{
        backgroundPosition: stops[index % 3] + '% ' + stops[Math.floor(index / 3)] + '%',
        width: size,
        height: size,
      }}
    />
  )
}
export function Company({ contactId }: { contactId: string }) {
  const { d } = useCRM()
  const contact = byId(d.contacts, contactId)!
  const org = byId(d.companies, contact.companyId)?.name
  const index = indexOfName(org || contact.name) % 6
  const Icon = [Layers3, Boxes, Sun, Building2, Zap, Landmark][index]
  return (
    <span className="flex">
      <span
        className="co"
        style={{
          background: ['#6259cf', '#07867b', '#e77a44', '#3471d4', '#dd6465', '#334055'][index],
        }}
      >
        <Icon size={20} />
      </span>
      <span className="fill">
        <b className="ell">{org || contact.name}</b>
        <small className="ell">{org ? contact.name : contact.email}</small>
      </span>
    </span>
  )
}
export function Stage({ stage }: { stage: string }) {
  const color =
    (
      {
        Penjajakan: 'blue',
        Penawaran: 'purple',
        Negosiasi: 'orange',
        Menang: 'green',
        Kalah: 'rose',
        Disetujui: 'green',
        Ditolak: 'rose',
        'Menunggu persetujuan': 'orange',
        Layak: 'green',
        'Sedang dinilai': 'purple',
        Baru: 'blue',
        Terkirim: 'green',
      } as Record<string, string>
    )[stage] || 'gray'
  return (
    <span className={'tag ' + color}>
      <i className="dot" />
      {stage}
    </span>
  )
}
export function Title({
  children,
  actions,
  sub,
}: {
  children: ReactNode
  actions?: ReactNode
  sub?: ReactNode
}) {
  return (
    <div className="title">
      <div>
        <h1>{children}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {actions && <div className="actionbar">{actions}</div>}
    </div>
  )
}
export function Dialog({
  title,
  close,
  children,
  wide = false,
  drawer = false,
}: {
  title: string
  close: () => void
  children: ReactNode
  wide?: boolean
  drawer?: boolean
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    el.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
    return () => el.close()
  }, [])
  const state = useCRM()
  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={drawer ? 'drawerDialog' : wide ? 'wide' : ''}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modalH">
        <h2>{title}</h2>
        <button className="iconBtn" aria-label="Tutup dialog" onClick={close}>
          <X size={19} />
        </button>
      </div>
      <div className="modalB stack">
        {children}
        {state?.error && (
          <p className="error" role="alert">
            {state.error}
          </p>
        )}
      </div>
    </dialog>
  )
}
export function Tag({ children, tone = '' }: { children: ReactNode; tone?: string }) {
  return (
    <span className={'tag ' + (tone || 'green')}>
      <CircleCheck size={13} />
      {children}
    </span>
  )
}
export function Empty({
  children = 'Belum ada data untuk pilihan ini.',
}: {
  children?: ReactNode
}) {
  return (
    <div className="empty">
      <Inbox size={24} />
      {children}
    </div>
  )
}
export function Link({
  to,
  children,
  primary = false,
}: {
  to: string
  children: ReactNode
  primary?: boolean
}) {
  return (
    <a className={primary ? 'btn primary' : 'link'} href={'#' + to}>
      {children}
    </a>
  )
}
export function Person({ id }: { id: string }) {
  const { d } = useCRM()
  const p = byId(d.contacts, id)
  return p ? (
    <a className="person" href={'#profile/' + id}>
      <Avatar name={p.name} />
      <span className="fill">
        <b>{p.name}</b>
        <small>{byId(d.companies, p.companyId)?.name || p.email}</small>
      </span>
    </a>
  ) : null
}
export function Field({
  label,
  name,
  value = '',
  options,
  type = 'text',
  hint,
  required = false,
  placeholder,
  fields,
  ...props
}: {
  label: string
  name: string
  value?: string | number | null
  options?: (string | [string, string])[]
  type?: string
  hint?: string
  required?: boolean
  placeholder?: string
  fields?: Record<string, string>
  min?: number
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => void
}) {
  const state = useCRM()
  const error = (fields || state.fields)?.[name]
  const attrs = {
    name,
    defaultValue: value ?? '',
    required,
    'aria-invalid': !!error,
    placeholder,
    ...props,
  }
  return (
    <label>
      {label}
      {required ? ' *' : ''}
      {options ? (
        <select {...attrs}>
          {options.map((o) =>
            typeof o === 'string' ? (
              <option key={o}>{o}</option>
            ) : (
              <option key={o[0]} value={o[0]}>
                {o[1]}
              </option>
            ),
          )}
        </select>
      ) : type === 'area' ? (
        <textarea {...attrs} rows={3} maxLength={4000} />
      ) : (
        <input {...attrs} type={type} maxLength={160} />
      )}
      {hint && <small>{hint}</small>}
      {error && <span className="error">{error}</span>}
    </label>
  )
}
export function Action({
  p,
  children,
  confirm,
  next,
  primary = false,
}: {
  p: Payload
  children: ReactNode
  confirm?: string
  next?: Parameters<Run>[1]
  primary?: boolean
}) {
  const { run, busy } = useCRM()
  return (
    <button
      type="button"
      className={primary ? 'btn primary' : 'btn'}
      disabled={busy}
      onClick={() => {
        if (!confirm || window.confirm(confirm)) void run(p, next)
      }}
    >
      {children}
    </button>
  )
}
export function Form({
  children,
  p,
  label,
  next,
  confirm,
  transform,
  inline = false,
}: {
  children?: ReactNode
  p: Payload
  label: string
  next?: Parameters<Run>[1]
  confirm?: string
  transform?: (f: Record<string, string>) => Payload
  inline?: boolean
}) {
  const { run, busy } = useCRM()
  return (
    <form
      noValidate
      className={inline ? 'row' : 'stack'}
      onSubmit={(e) => {
        e.preventDefault()
        const el = e.currentTarget
        const f = Object.fromEntries(new FormData(el)) as Record<string, string>
        if (confirm && !window.confirm(confirm)) return
        void run({ ...p, ...(transform ? transform(f) : f) }, (result) => {
          if (typeof next === 'string') location.hash = next
          else if (next) next(result)
          else el.reset()
        })
      }}
    >
      {children}
      <button className="btn primary" disabled={busy}>
        {label}
      </button>
    </form>
  )
}
export function Search({
  value,
  set,
  placeholder = 'Cari…',
}: {
  value: string
  set: (v: string) => void
  placeholder?: string
}) {
  return (
    <div className="filterbox">
      <Lens size={17} />
      <input
        type="search"
        aria-label={placeholder}
        placeholder={placeholder}
        value={value}
        onChange={(e) => set(e.target.value)}
      />
    </div>
  )
}
export function Tabs({
  options,
  active,
  set,
}: {
  options: string[]
  active: string
  set: (s: string) => void
}) {
  return (
    <div className="tabs">
      {options.map((t) => (
        <button
          type="button"
          key={t}
          className={active === t ? 'cur' : ''}
          aria-pressed={active === t}
          onClick={() => set(t)}
        >
          {t}
        </button>
      ))}
    </div>
  )
}

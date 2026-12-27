import { useState } from 'react'
import { Plus } from 'lucide-react'
import {
  Avatar,
  Title,
  Action,
  Empty,
  Field,
  Form,
  Link,
  Person,
  Search,
  Tabs,
  Tag,
  useCRM,
} from './core'
import { byId, channels, emailKey, phoneKey, roles, time } from '../lib/shared'
export function Directory({ part, id }: { part: string; id: string }) {
  const { d, go } = useCRM(),
    [q, search] = useState(''),
    [archived, set] = useState(false),
    [company, setCompany] = useState('')
  const business = part === 'companies',
    edit = ['edit', 'company'].includes(part),
    can = ['Sales', 'Admin'].includes(d.me.role)
  const [phone, setPhone] = useState(''),
    [email, setMail] = useState('')
  if (edit && can) {
    const person = byId(d.contacts, id),
      co = byId(d.companies, id)
    const duplicate = d.contacts.filter(
      (c) =>
        c.id !== id &&
        ((phone && phoneKey(phone) === c.phoneKey) || (email && emailKey(email) === c.emailKey)),
    )
    return (
      <section className="panel narrow">
        <Link to="contacts">Kembali ke daftar</Link>
        <h1>
          {id ? 'Edit' : 'Tambah'} {part === 'edit' ? 'kontak' : 'perusahaan'}
        </h1>
        {part === 'company' ? (
          <Form p={{ action: 'company', id }} label="Simpan perusahaan" next="contacts/companies">
            <Field name="name" label="Nama perusahaan" value={co?.name} required />
            <Field name="sector" label="Bidang usaha" value={co?.sector} />
          </Form>
        ) : (
          <Form
            p={{ action: 'contact', id }}
            label="Simpan kontak"
            next={(v) => go('profile/' + v)}
            transform={(f) => ({ ...f, separate: !!f.separate })}
          >
            <Field name="name" label="Nama" value={person?.name} required />
            <Field
              label="Email"
              name="email"
              value={person?.email}
              onChange={(e) => setMail(e.target.value)}
            />
            <Field
              name="phone"
              label="Nomor WhatsApp"
              value={person?.phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <Field
              name="companyId"
              label="Perusahaan"
              value={person?.companyId}
              options={[
                ['', 'Tanpa perusahaan'],
                ...d.companies
                  .filter((c) => !c.archived)
                  .map((c) => [c.id, c.name] as [string, string]),
              ]}
            />
            {!!duplicate.length && (
              <div className="notice">
                Kemungkinan duplikat{' '}
                {duplicate.map((c) => (
                  <button
                    className="btn tiny"
                    type="button"
                    key={c.id}
                    onClick={() => {
                      if (confirm('Gunakan profil lama ini? Isian baru tidak disimpan.'))
                        go('profile/' + c.id)
                    }}
                  >
                    Gunakan {c.name}
                  </button>
                ))}
                <label>
                  <input type="checkbox" name="separate" /> Tetap simpan sebagai profil terpisah
                </label>
              </div>
            )}
          </Form>
        )}
      </section>
    )
  }
  const list = (business ? d.companies : d.contacts).filter(
    (c) =>
      c.archived === archived &&
      ('sector' in c || !company || company === c.companyId) &&
      [c.name, ...('sector' in c ? [c.sector] : [c.email, c.phone, c.phoneKey])]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase()),
  )
  return (
    <>
      <Title
        actions={
          can && (
            <Link primary to={'contacts/' + (business ? 'company' : 'edit')}>
              <Plus size={17} /> Tambah {business ? 'perusahaan' : 'kontak'}
            </Link>
          )
        }
      >
        Kontak
      </Title>
      <Tabs
        active={business ? 'Perusahaan' : 'Kontak'}
        set={(v) => go(v === 'Kontak' ? 'contacts' : 'contacts/companies')}
        options={['Kontak', 'Perusahaan']}
      />
      <section className="card">
        <div className="head row">
          <Search
            value={q}
            set={search}
            placeholder={business ? 'Cari perusahaan…' : 'Cari nama, email, atau telepon…'}
          />
          {!business && (
            <select
              aria-label="Filter perusahaan"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
            >
              <option value="">Semua perusahaan</option>
              {d.companies.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
          <label>
            <input type="checkbox" checked={archived} onChange={() => set(!archived)} /> Arsip
          </label>
        </div>
        {!list.length ? (
          <Empty />
        ) : (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  {(business
                    ? ['Perusahaan', 'Bidang usaha', 'Kontak']
                    : ['Nama', 'Email', 'WhatsApp', 'Sumber awal', 'Interaksi terakhir']
                  ).map((x) => (
                    <th key={x}>{x}</th>
                  ))}
                  {can && <th>Tindakan</th>}
                </tr>
              </thead>
              <tbody>
                {list.map((c) => (
                  <tr key={c.id}>
                    {'sector' in c ? (
                      <>
                        <td>
                          <b>{c.name}</b>
                        </td>
                        <td>{c.sector || '—'}</td>
                        <td>
                          <div className="row">
                            {d.contacts
                              .filter((p) => p.companyId === c.id)
                              .map((p) => (
                                <Link key={p.id} to={'profile/' + p.id}>
                                  {p.name}
                                </Link>
                              ))}
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>
                          <Person id={c.id} />
                        </td>
                        <td>{c.email || '—'}</td>
                        <td>{c.phone || '—'}</td>
                        <td>
                          {c.source}
                          <small>{c.campaign}</small>
                        </td>
                        <td>{time(c.lastAt)}</td>
                      </>
                    )}
                    {can && (
                      <td>
                        <div className="row">
                          <Link to={'contacts/' + (business ? 'company/' : 'edit/') + c.id}>
                            Edit
                          </Link>
                          <Action
                            p={{
                              action: 'archive',
                              kind: business ? 'company' : 'contact',
                              id: c.id,
                              archived: !archived,
                            }}
                            confirm={archived ? undefined : 'Arsipkan tanpa menghapus riwayat?'}
                          >
                            {archived ? 'Pulihkan' : 'Arsipkan'}
                          </Action>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
export function Permissions({ id }: { id: string }) {
  const { d } = useCRM()
  return (
    <>
      <h3>Izin promosi</h3>
      {channels.map((channel) => {
        const list = d.consents.filter((i) => i.contactId === id && i.channel === channel),
          given = list[0]?.granted
        return (
          <div key={channel}>
            <div className="line">
              <strong>{channel}</strong>
              <Tag tone={given ? '' : 'gray'}>
                {given ? 'Aktif' : given === false ? 'Dicabut' : 'Belum diketahui'}
              </Tag>
              <Action
                p={{ action: 'consent', id, channel, granted: !given }}
                confirm={
                  given
                    ? 'Cabut izin promosi ' + channel + '?'
                    : 'Simulasikan persetujuan pelanggan?'
                }
              >
                {given ? 'Cabut' : 'Beri'} izin {channel}
              </Action>
            </div>
            {list.map((i) => (
              <small key={i.id}>
                {time(i.at)} · {i.granted ? 'Setuju' : 'Dicabut'} · {i.source} · {i.version}
              </small>
            ))}
          </div>
        )
      })}
      <small>Simulasi pelanggan · Izin promosi terpisah dari percakapan layanan.</small>
    </>
  )
}
export const rights: Record<string, string> = {
  Admin: 'Kelola anggota, undangan lokal, perusahaan dan kontak.',
  Sales: 'Tangani chat tim, prospek dan peluang milik Anda.',
  Marketing: 'Kelola segmen dan ajukan kampanye untuk ditinjau.',
  Manajer: 'Lihat data tim dan tinjau persetujuan kampanye.',
}
export function Settings() {
  const { d } = useCRM(),
    admin = d.me.role === 'Admin'
  return (
    <div className="grid2">
      <section className="panel">
        <h2>Anggota · {d.workspace.name}</h2>
        {d.members.map((m) => (
          <div key={m.id} className="line">
            <Avatar name={m.name} />
            <span className="fill">
              <strong>
                {m.name} · {m.role}
              </strong>
              <small>
                {m.demo ? 'Identitas demo' : 'Undangan lokal · ' + m.email} ·{' '}
                {m.active ? 'Aktif' : 'Nonaktif'}
              </small>
            </span>
            {admin && m.id !== d.me.id && (
              <Action
                confirm="Ubah status anggota lokal?"
                p={{ action: 'member', id: m.id, active: !m.active }}
              >
                {m.active ? 'Nonaktifkan' : 'Aktifkan'}
              </Action>
            )}
          </div>
        ))}
        {admin && (
          <Form p={{ action: 'invite' }} label="Buat undangan lokal">
            <Field name="name" label="Nama" required />
            <Field name="email" label="Email fiktif" required />
            <Field name="role" label="Peran" options={[...roles]} />
          </Form>
        )}
      </section>
      <section className="panel">
        <h2>Hak akses demo</h2>
        {roles.map((role) => (
          <p key={role}>
            <strong>{role}</strong>
            <small>{rights[role]}</small>
          </p>
        ))}
        <p>
          Hanya identitas contoh yang tersedia di pemilih. Undangan tersimpan lokal. Tidak ada
          autentikasi produksi.
        </p>
        {d.workspace.id === 'utama' && (
          <Action
            p={{ action: 'reset', confirm: 'RESET' }}
            confirm="Hapus perubahan demo di kedua ruang dan pulihkan data awal?"
            next={() => {
              sessionStorage.removeItem('guide')
              window.dispatchEvent(new Event('guide-change'))
              location.hash = 'home'
            }}
          >
            Reset demo
          </Action>
        )}
      </section>
    </div>
  )
}

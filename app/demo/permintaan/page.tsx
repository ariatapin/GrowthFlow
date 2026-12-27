'use client'
import { useEffect, useState } from 'react'
import { Clock, Logo, Field, post } from '../../../ui/core'
import Link from 'next/link'
import { blank, initialTime } from '../../../lib/shared'
export default function RequestPage() {
  const [params, setParams] = useState<URLSearchParams>(),
    [now, setNow] = useState(initialTime),
    [example, setExample] = useState(0),
    [fields, errors] = useState<Record<string, string>>({}),
    [busy, setBusy] = useState(false),
    [saved, save] = useState(false),
    [error, setError] = useState(''),
    [key] = useState(() => crypto.randomUUID())
  useEffect(() => {
    post({ action: 'clock' })
      .then((r) => {
        setNow(r.now)
        setParams(new URLSearchParams(location.search))
      })
      .catch(() => setError('Tidak dapat membaca waktu. Muat ulang halaman.'))
  }, [])
  return (
    <main className="publicPage">
      <header className="row between">
        <Logo />
        <Clock now={now} />
      </header>
      <section className="panel formCard">
        <small>STUDIO AKAR · FORMULIR LOKAL</small>
        {saved ? (
          <>
            <h1>Permintaan tersimpan</h1>
            <p>Langkah berikutnya, kirim pesan pelanggan di WhatsApp simulasi.</p>
            <Link prefetch={false} href="/#inbox/new" className="btn primary">
              Buka Kotak Masuk
            </Link>
          </>
        ) : (
          <>
            <div className="between row">
              <h1>Permintaan proyek</h1>
              <button className="btn" onClick={() => setExample(example + 1)}>
                Isi contoh Rani
              </button>
            </div>
            <p className="miniBox">
              Gunakan data fiktif. Asal iklan simulasi · {params?.get('utm_source') || blank} /{' '}
              {params?.get('utm_campaign') || blank}
            </p>

            <form
              key={example}
              className="stack"
              noValidate
              onSubmit={async (e) => {
                e.preventDefault()
                const f = new FormData(e.currentTarget)
                setBusy(true)
                try {
                  const r = await post({
                    action: 'request',
                    key,
                    ...Object.fromEntries(f),
                    emailOpt: f.has('emailOpt'),
                    waOpt: f.has('waOpt'),
                    ...Object.fromEntries(
                      ['source', 'medium', 'campaign', 'content', 'term'].map((k) => [
                        k,
                        params?.get('utm_' + k) || '',
                      ]),
                    ),
                  })
                  errors(r.fields || {})
                  setError(r.error || '')
                  save(!!r.ok)
                } catch {
                  setError('Penyimpanan gagal. Kirim ulang dengan tombol yang sama.')
                } finally {
                  setBusy(false)
                }
              }}
            >
              <div className="grid2">
                {[
                  ['name', 'Nama', 'Rani'],
                  ['company', 'Perusahaan', 'PT Contoh Nusantara'],
                  ['email', 'Email', 'rani@example.com'],
                  ['phone', 'Nomor WhatsApp', '080000000099'],
                  ['service', 'Layanan', 'Katalog web'],
                  ['deadline', 'Tenggat (opsional)', ''],
                  ['need', 'Kebutuhan', 'Katalog web untuk menampilkan produk perusahaan'],
                ].map(([name, label, value]) => (
                  <Field
                    key={name}
                    name={name}
                    label={label}
                    fields={fields}
                    required={name !== 'deadline'}
                    type={name === 'deadline' ? 'date' : name === 'need' ? 'area' : 'text'}
                    value={example ? value : ''}
                  />
                ))}
              </div>
              <label>
                <input type="checkbox" name="emailOpt" defaultChecked={!!example} /> Saya setuju
                menerima promosi melalui email (opsional).
              </label>
              <label>
                <input type="checkbox" name="waOpt" /> Saya setuju menerima promosi melalui WhatsApp
                (opsional).
              </label>
              {error && (
                <p className="error" role="alert">
                  {error}
                </p>
              )}
              <button className="primary" disabled={!params || busy}>
                {busy ? 'Menyimpan…' : 'Kirim permintaan'}
              </button>
            </form>
          </>
        )}
        <Link prefetch={false} className="link" href="/">
          Kembali ke Ringkasan
        </Link>
      </section>
    </main>
  )
}

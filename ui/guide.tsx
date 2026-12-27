import { useEffect, useState } from 'react'
import { CirclePlay, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { sampleUrl } from '../lib/shared'
import { useCRM, type Payload } from './core'
import type { Data } from '../server/state'

export function syncGuide(p: Payload, d: Data) {
  if (d.workspace.id !== 'utama') return
  const current = sessionStorage.getItem('guide')
  if (current === null) return
  const index = Number(current)
  const lead = d.leads.find((l) => l.campaign === 'web-desember')
  const deal = d.deals.find((r) => r.leadId === lead?.id)
  const chat = d.chats.find((c) => c.leadId === lead?.id)
  const edition = d.editions.find((v) => v.id === p.id)
  const completed = [
    false,
    p.action === 'link' && p.leadId === lead?.id,
    p.action === 'convert' && p.id === lead?.id,
    p.action === 'send' && p.id === deal?.id,
    p.action === 'propose' && edition?.segmentId === 'rani',
    p.action === 'approve' && edition?.segmentId === 'rani',
    p.step === 'before',
    p.action === 'incoming' && p.id === chat?.id,
    p.step === 'minute',
    p.action === 'promise' && p.id === deal?.id,
    p.step === 'next',
    p.action === 'won' && p.id === deal?.id,
  ]
  if (completed[index]) {
    sessionStorage.setItem('guide', String(index + 1))
    window.dispatchEvent(new Event('guide-change'))
  }
}
const steps = [
  [
    'Sales',
    'Buka formulir',
    'Isi contoh Rani, lalu kirim. Hanya promosi email yang dicentang.',
    sampleUrl,
  ],
  [
    'Sales',
    'Pesan pelanggan',
    'Isi pesan Rani, kirim, ambil chat dan konfirmasi tautan ke permintaan Rani.',
    'inbox/new',
  ],
  [
    'Sales',
    'Buka chat',
    'Analisis pesan. Terima layanan, anggaran sekitar 15 juta dan tenggat. Simpan status Layak, lalu buat peluang dengan tugas konsultasi.',
    'inbox',
  ],
  [
    'Sales',
    'Buka peluang',
    'Simpan harga 12000000, pindah ke Penawaran dan tandai dikirim. Jatuh tempo Rabu pukul 10.00 WIB.',
    'board',
  ],
  [
    'Marketing',
    'Buat kampanye',
    'Isi contoh portofolio Rani. Simpan draf lalu ajukan persetujuan.',
    'campaign/draft',
  ],
  [
    'Manajer',
    'Tinjau kampanye',
    'Periksa pratinjau untuk Rani, lalu setujui versi ini.',
    'campaign',
  ],
  [
    'Sales',
    'Buka jam virtual',
    'Pilih 1 menit sebelum jadwal. Waktu menjadi Rabu pukul 09.59 WIB.',
    'auto',
  ],
  [
    'Sales',
    'Buka chat',
    'Simulasikan balasan pelanggan. Isi balasan Jumat dan kirim. Untuk pembanding, lewati langkah ini atau cabut izin email di profil.',
    'inbox',
  ],
  [
    'Sales',
    'Periksa otomasi',
    'Majukan +1 menit. Balasan menghentikan email dan membuat satu tugas baca. Tanpa balasan dan dengan izin aktif, satu email keluar.',
    'auto',
  ],
  [
    'Sales',
    'Atur janji',
    'Selesaikan tugas baca lalu tetapkan janji Jumat 11 Desember 2026 pukul 10.00 WIB.',
    'board',
  ],
  ['Sales', 'Majukan jam', 'Pilih Ke jadwal berikutnya untuk mencapai janji Jumat.', 'auto'],
  [
    'Sales',
    'Kembali ke peluang',
    'Pindah ke Negosiasi. Buka Tutup peluang dan pilih Menang dengan nilai akhir 12000000.',
    'board',
  ],
  [
    'Manajer',
    'Lihat laporan',
    'Pilih kampanye akuisisi web-desember. Klik nilai kontrak Rp12 juta dan buka transaksinya.',
    'home/report',
  ],
]
export function Guide({ home, route }: { home: boolean; route: string }) {
  const { d, go } = useCRM(),
    [index, set] = useState(-1)
  useEffect(() => {
    const read = () => set(Number(sessionStorage.getItem('guide') ?? '-1'))
    queueMicrotask(read)
    window.addEventListener('guide-change', read)
    return () => window.removeEventListener('guide-change', read)
  }, [])
  const move = (n: number) => {
    set(n)
    if (n < 0) sessionStorage.removeItem('guide')
    else sessionStorage.setItem('guide', String(n))
  }
  const lead = d.leads.find((l) => l.campaign === 'web-desember'),
    chat = d.chats.find((c) => c.name === 'Rani'),
    deal = d.deals.find((r) => r.leadId === lead?.id),
    campaign = d.campaigns.find((c) => c.name === 'Portofolio Rani')
  if (d.workspace.id !== 'utama') return null
  if (!steps[index])
    return home ? (
      <button className="btn primary" onClick={() => move(0)}>
        <CirclePlay size={18} />
        Mulai demo Rani
      </button>
    ) : null
  const [role, label, body, path] = steps[index]
  const target =
    (path === 'inbox' || path === 'inbox/new') && chat
      ? 'inbox/' + chat.id
      : path === 'board' && deal
        ? 'board/' + deal.id
        : path === 'campaign' && campaign
          ? 'campaign/review/' + campaign.id
          : path
  return (
    <div className="guide">
      <div>
        <strong>
          Demo Rani · {index + 1}/{steps.length} · {role}
        </strong>
        <p>
          {d.me.role !== role ? 'Pilih ' + role + ' di pemilih identitas. ' : ''}
          {body}
        </p>
      </div>
      <div className="row">
        <button aria-label="Langkah sebelumnya" disabled={!index} onClick={() => move(index - 1)}>
          <ChevronLeft size={16} />
        </button>
        {route !== target && (
          <button
            className="btn primary"
            onClick={() => {
              if (!index) {
                move(1)
                location.assign(target)
              } else go(target)
            }}
          >
            {label}
          </button>
        )}
        <button
          aria-label="Langkah berikutnya"
          onClick={() => move(index + 1 === steps.length ? -1 : index + 1)}
        >
          {index + 1 === steps.length ? 'Selesai' : <ChevronRight size={16} />}
        </button>
        <button aria-label="Tutup panduan" onClick={() => move(-1)}>
          <X size={16} />
        </button>
      </div>
    </div>
  )
}

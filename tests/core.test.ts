import { performanceFor } from '../lib/performance'
import { it, expect, beforeAll, beforeEach, afterAll } from 'vitest'
import { migrate } from '../scripts/migrate'
import { db } from '../server/db'
import { seed } from '../server/seed'
import { context, execute, request, session } from '../server/service'
import { analyze, amount } from '../lib/analysis'
import { snapshot } from '../server/state'
beforeAll(() => {
  expect(process.env.GF_DATABASE).toBe('unit')
  migrate()
})
beforeEach(() => db.$transaction((tx) => seed(tx, true)))
afterAll(() => db.$disconnect())
const act = (p: Record<string, unknown>, who = 'sales') =>
  db.$transaction(async (tx) => execute(await context(tx, who), p))
const state = (who = 'manager') => db.$transaction((tx) => snapshot(tx, who))
const sample = {
  key: 'one',
  name: 'Rani',
  company: 'PT Contoh Nusantara',
  email: 'rani@example.com',
  phone: '080000000099',
  source: 'instagram',
  campaign: 'web-desember',
  medium: 'paid_social',
  term: '',
  content: '',
  deadline: '',
  need: 'Situs untuk katalog baru',
  service: 'Katalog web',
  emailOpt: true,
  waOpt: false,
}
it('F01 isolasi sesi, relasi dan kepemilikan', async () => {
  const a = await session('', { action: 'switch', id: 'sales' }),
    b = await session('', { action: 'switch', id: 'tester' })
  expect(a.data.contacts.some((p) => p.id === 'isolated')).toBe(false)
  expect(b.data.contacts.map((c) => c.name)).toEqual(['Alya Wijaya'])
  expect(b.data.deals).toHaveLength(0)
  await expect(
    act({ action: 'archive', id: 'isolated', kind: 'contact', archived: true }),
  ).rejects.toThrow()
  await expect(
    act(
      {
        action: 'contact',
        id: '',
        companyId: 'co1',
        phone: '',
        email: '',
        name: 'X',
        separate: false,
      },
      'tester',
    ),
  ).rejects.toThrow()
  await expect(session('xyz', { action: 'switch', id: 'unknown' })).rejects.toThrow()
  await expect(
    act({ action: 'qualify', id: 'l3', ownerId: 'sales', need: 'Kebutuhan baru', status: 'Layak' }),
  ).rejects.toThrow()
})
it('F02 nomor Indonesia, profil terpisah dan arsip', async () => {
  const p = {
    action: 'contact',
    id: '',
    companyId: 'co1',
    phone: '+6280000000000',
    name: 'X',
    email: '',
    separate: false,
  }
  await expect(act(p)).rejects.toThrow(/serupa/)
  await act({ ...p, separate: true })
  await act({ action: 'archive', kind: 'contact', id: 'c0', archived: true })
  expect((await state()).deals.find((d) => d.id === 'd0')?.final).toBe(8000000)
})
it('F03 atribusi pertama dan idempotensi', async () => {
  await Promise.all([request(sample), request(sample)])
  await request({ ...sample, key: 'two', campaign: 'baru', source: 'Web' })
  const d = await state(),
    c = d.contacts.filter((p) => p.name === 'Rani')
  expect(c).toHaveLength(1)
  expect(c[0].campaign).toBe(sample.campaign)
  expect(
    d.leads
      .filter((l) => l.contactId === c[0].id)
      .map((l) => l.campaign)
      .sort(),
  ).toEqual(['baru', sample.campaign])
})
const message = {
  action: 'incoming',
  id: '',
  name: 'Rani',
  body: 'Kami butuh katalog web sekitar 15 juta sebelum 15 Februari 2027',
  external: 'new',
}
it('F05 klaim serentak dan duplikat', async () => {
  const id = await act(message)
  await act(message)
  const results = await Promise.allSettled(
    ['sales', 'other'].map((who) => act({ action: 'claim', id }, who)),
  )
  expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1)
  expect((await state()).messages.filter((m) => m.chatId === id)).toHaveLength(1)
})
it('F06 alih agen, catatan privat dan riwayat', async () => {
  const id = 'chat16'
  await act({ action: 'say', id, kind: 'Catatan', body: 'Pribadi' })
  await act({ action: 'assign', id, agentId: 'other' })
  const d = await state('other')
  expect(d.events.some((e) => e.body.includes('Dialihkan'))).toBe(true)
  expect(d.messages.find((m) => m.id === 'msg16')).toBeTruthy()
  expect((await state('market')).messages.find((m) => m.kind === 'Catatan')).toBeUndefined()
})
it('F07 ekstraksi mempertahankan bukti', () => {
  const read = (body: string) => analyze([{ id: '1', body }])
  expect(read('sebelum 15 Februari 2027')[1].value).toBe('')
  expect(read(message.body)[1].quote).toBe('sekitar 15 juta')
  expect(amount(read(message.body.replace('15 juta', '18 juta'))[1].value)).toBe(18000000)
  expect(amount(read('Rp12.000.000')[1].value)).toBe(12000000)
  expect(read('15 juta atau 12 juta')[1].value).toBe('')
})
it('F08 konversi serentak, transaksi tunggal', async () => {
  await request(sample)
  const id = (await state()).leads[0].id
  const p = { action: 'convert', id, title: 'Web', next: 'Diskusi' }
  await expect(act(p)).rejects.toThrow()
  await act({ action: 'qualify', id, need: sample.need, status: 'Layak', ownerId: 'sales' })
  const [a, b] = await Promise.all([act(p), act(p)])
  expect(a).toBe(b)
  expect((await state()).tasks.filter((t) => t.dealId === a)).toHaveLength(1)
})

import { report, initialFilters } from '../lib/report'
import { evaluate, render } from '../lib/segment'
import { businessDay, queue, initialTime } from '../lib/shared'
const advance = (step = 'next') => act({ action: 'advance', step })
const consent = (granted: boolean, id = 'c8', channel = 'Email') =>
  act({ action: 'consent', id, channel, granted })
const draft = {
  action: 'draft',
  id: '',
  name: 'SEO',
  segmentId: 'sample',
  subject: 'Halo {{nama}}',
  body: 'Coba {{layanan}}',
}
async function approve() {
  const id = await act(draft, 'market')
  const edition = (await state()).editions.find((v) => v.campaignId === id)!
  await act({ action: 'propose', id: edition.id }, 'market')
  await act({ action: 'approve', id: edition.id }, 'manager')
  return id
}
const send = (i = 8) => act({ action: 'send', id: 'd' + i }, i % 4 === 3 ? 'other' : 'sales')
const incoming = async (i = 8) => {
  const id = await act({ ...message, external: 'in' + i })
  await act({ action: 'claim', id })
  await act({ action: 'link', id, contactId: 'c' + i, leadId: 'l' + i })
  return id
}
it('F04 izin terpisah dan pembatalan permanen', async () => {
  await consent(true, 'c8', 'WhatsApp')
  await send()
  await approve()
  await advance('before')
  await consent(false)
  await consent(true)
  await advance('minute')
  const d = await state()
  expect(d.jobs[0].reason).toMatch(/dicabut/)
  expect(d.mails).toHaveLength(0)
  expect(d.consents.find((c) => c.channel === 'WhatsApp')?.granted).toBe(true)
})
it('F09 penawaran terpisah dan hasil terlindungi', async () => {
  await expect(act({ action: 'price', id: 'd7', price: 1 })).rejects.toThrow()
  await act({ action: 'move', id: 'd8', stage: 'Negosiasi' })
  expect((await state()).jobs).toHaveLength(0)
  await expect(act({ action: 'won', id: 'd8', final: 0 })).rejects.toThrow()
  await expect(act({ action: 'lost', id: 'd8', loss: '' })).rejects.toThrow()
  await act({ action: 'won', id: 'd8', final: 1000000 })
  const d = await state()
  expect(report(d).active.some((x) => x.id === 'd8')).toBe(false)
  expect(report(d).won.some((x) => x.id === 'd8')).toBe(true)
})
it('F10 janji menahan promosi tanpa menggeser interaksi', async () => {
  await send()
  await approve()
  await act({ action: 'promise', id: 'd8', due: '2026-12-11T10:00' })
  await advance('day')
  await advance('day')
  let d = await state()
  const deal = d.deals.find((x) => x.id === 'd8')!
  expect(queue(null, deal.promise, 'Kontak', d.workspace.now)).toBe('Menunggu janji')
  expect(queue(d.workspace.now, deal.promise, 'Baca', d.workspace.now)).toBe('Hari ini')
  expect(d.contacts.find((c) => c.id === 'c8')?.lastAt).toBe(initialTime)
  await advance('day')
  await advance('day')
  await advance('process')
  d = await state()
  expect(d.jobs[0].status).toBe('Ditahan')
  expect(d.mails).toHaveLength(0)
})
it('F11 segmen dinamis 10 menjadi 7', async () => {
  const rows = async () => {
    const d = await state()
    return evaluate(d, d.segments.find((s) => s.id === 'sample')!)
  }
  const list = await rows()
  expect(list).toHaveLength(10)
  expect(list.filter((x) => !x.reason)).toHaveLength(7)
  await consent(false)
  expect((await rows()).filter((x) => !x.reason)).toHaveLength(6)
})
it('F12 versi, peran dan daftar penerima', async () => {
  expect(render('Halo {{nama}}', '', '')).toBe('Halo Kak')
  await expect(act({ ...draft, body: '{{salah}}' }, 'market')).rejects.toThrow()
  await send()
  const id = await approve()
  const d = await state()
  expect(d.recipients).toHaveLength(7)
  await expect(act({ action: 'approve', id: d.editions[0].id }, 'market')).rejects.toThrow()
  await act({ ...draft, id, subject: 'Revisi' }, 'market')
  await advance()
  expect((await state()).jobs[0].reason).toMatch(/Versi/)
  expect((await state()).mails).toHaveLength(0)
})
it('F12 tujuh disetujui menjadi lima, tanpa tambahan baru', async () => {
  for (let i = 8; i <= 14; i++) await send(i)
  await approve()
  await consent(true, 'c6')
  await send(6)
  await consent(false)
  await incoming(9)
  await advance()
  const d = await state()
  expect(d.mails).toHaveLength(5)
  expect(d.mails.some((m) => ['c6', 'c8', 'c9'].includes(m.contactId))).toBe(false)
})
it('F13 otomasi Jumat ke Selasa dan pengulangan atomik', async () => {
  expect(businessDay('2026-12-11T03:00:00.000Z', 2)).toBe('2026-12-15T03:00:00.000Z')
  await incoming()
  await send()
  await advance('day')
  await approve()
  await advance()
  await Promise.all([advance('process'), advance('process')])
  const d = await state()
  expect(d.mails).toHaveLength(1)
  expect(d.mails[0].at).toBe('2026-12-09T03:00:00.000Z')
})
it('F13 otomasi balasan satu menit sebelum jadwal', async () => {
  const id = await incoming()
  await send()
  await approve()
  await advance('before')
  await act({ ...message, id, external: 'reply' })
  await act({ ...message, id, external: 'reply2' })
  expect((await state()).tasks.filter((t) => t.kind === 'Baca')).toHaveLength(1)
  await advance('minute')
  const d = await state()
  expect(d.mails).toHaveLength(0)
  expect(d.jobs[0].reason).toMatch(/membalas/)
})
it('F13 otomasi penutupan, tanpa izin dan tanpa persetujuan', async () => {
  await send()
  await send(9)
  await send(6)
  await act({ action: 'lost', id: 'd8', loss: 'Ditunda' })
  await act(draft, 'market')
  await advance()
  const d = await state()
  expect(d.mails).toHaveLength(0)
  expect(d.jobs.map((j) => j.reason).join(' ')).toMatch(/ditutup/)
  expect(d.jobs.map((j) => j.reason).join(' ')).toMatch(/Izin/)
  expect(d.jobs.map((j) => j.reason).join(' ')).toMatch(/persetujuan/)
})
it('F14 laporan tanpa perkalian baris', async () => {
  const d = await state(),
    r = report(d, { ...initialFilters, campaign: 'uji-konversi' })
  expect([r.won.length, r.lost.length, r.active.length, r.rate, r.total]).toEqual([
    2, 3, 1, 40, 20000000,
  ])
  expect(report(d, { ...initialFilters, campaign: 'kosong' }).rate).toBeNull()
  expect(report(d, { ...initialFilters, start: '2026-12-07' }).won).toHaveLength(0)
})

it('F01 undangan lokal tidak menambah identitas sesi dan permintaan lama ditolak', async () => {
  const { key, data } = await session('', { action: 'switch', id: 'admin' })
  const p = {
    action: 'invite',
    name: 'Tamu Lokal',
    email: 'tamu@example.com',
    role: 'Marketing',
    revision: data.workspace.revision,
  }
  const updated = await session(key, p)
  expect(updated.data.identities).toHaveLength(6)
  expect(updated.data.members.some((m) => m.name === 'Tamu Lokal')).toBe(true)
  await expect(session(key, { ...p, email: 'lain@example.com' })).rejects.toThrow(/berubah/)
  await expect(act(p, 'sales')).rejects.toThrow()
})
it('F03 F08 proyek kedua untuk kontak yang sama dapat dikonversi', async () => {
  await request(sample)
  await request({ ...sample, key: 'second', campaign: 'baru' })
  const ids = (await state()).leads.filter((l) => l.key === 'one' || l.key === 'second')
  for (const row of ids) {
    await act({ action: 'qualify', id: row.id, ownerId: 'sales', status: 'Layak', need: row.need })
    await act({ action: 'convert', id: row.id, title: 'Katalog', next: 'Konsultasi' })
  }
  const d = await state()
  expect(ids).toHaveLength(2)
  expect(new Set(ids.map((i) => i.contactId)).size).toBe(1)
  expect(d.deals.filter((x) => ids.some((l) => l.id === x.leadId))).toHaveLength(2)
})
it('F07 tinjauan setiap isian menyimpan bukti asli dan hasil koreksi', async () => {
  await request(sample)
  const lead = (await state()).leads[0],
    id = await act(message)
  await act({ action: 'claim', id })
  await act({ action: 'link', id, leadId: lead.id, contactId: lead.contactId })
  await act({ action: 'analyze', id })
  await act({ action: 'review', id, field: 'budget', decision: 'Koreksi', value: '18 juta' })
  await act({ action: 'review', id, field: 'deadline', decision: 'Tolak', value: '' })
  const d = await state()
  expect(d.leads[0].budget).toBe(18000000)
  expect(d.leads[0].deadline).toBe('')
  expect(d.suggestions.find((s) => s.field === 'budget')?.quote).toBe('sekitar 15 juta')
})
it('F12 persetujuan gugur saat aturan segmen diubah', async () => {
  await send()
  await approve()
  const s = (await state()).segments.find((v) => v.id === 'sample')!
  await act({ action: 'segment', ...s, source: 'instagram' }, 'market')
  await advance()
  const d = await state()
  expect(d.editions[0].status).toBe('Kedaluwarsa')
  expect(d.mails).toHaveLength(0)
})
it('F13 alamat kosong dan kontak arsip memblokir promosi', async () => {
  await send()
  await send(9)
  await approve()
  await act({ action: 'archive', id: 'c8', kind: 'contact', archived: true })
  await act({
    action: 'contact',
    id: 'c9',
    companyId: 'co9',
    name: 'Bayu Surya',
    phone: '',
    email: '',
    separate: true,
  })
  await advance()
  const d = await state()
  expect(d.jobs.map((j) => j.reason).sort()).toEqual([
    'Alamat email tidak valid',
    'Kontak diarsipkan',
  ])
  expect(d.mails).toHaveLength(0)
})
it('F12 F13 penolakan menghentikan eksekusi', async () => {
  await send()
  await act(draft, 'market')
  const id = (await state()).editions[0].id
  await act({ action: 'propose', id }, 'market')
  await act({ action: 'reject', id, reason: 'Subjek perlu ditinjau' }, 'manager')
  await advance()
  expect((await state()).mails).toHaveLength(0)
})
it('F14 grafik, angka ringkasan dan penelusuran mengacu pada transaksi yang sama', async () => {
  const d = await state('sales')
  const { summary, series } = performanceFor(d, 7)
  expect(summary.leads).toHaveLength(128)
  expect(summary.active).toHaveLength(36)
  expect(summary.rate).toBe(64)
  expect(summary.total).toBe(186000000)
  expect(series.flatMap((day) => day.leads)).toHaveLength(summary.leads.length)
  const conversions = series.flatMap((day) => day.newDeals.map((x) => x.id))
  expect(new Set(conversions).size).toBe(conversions.length)
  expect(series.at(-1)?.active).toHaveLength(summary.active.length)
  expect(series.at(-1)?.total).toBe(summary.total)
  expect(performanceFor(d, 15).summary.leads.length).toBeGreaterThan(summary.leads.length)
  const empty = performanceFor(await state('tester'), 7)
  expect(empty.summary.rate).toBeNull()
  expect(empty.deltas).toEqual([null, null, null, null])
})

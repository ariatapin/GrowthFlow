export const initialTime = '2026-12-07T03:00:00.000Z'
export const sampleUrl =
  '/demo/permintaan?utm_source=instagram&utm_medium=paid_social&utm_campaign=web-desember'
export const roles = ['Admin', 'Sales', 'Marketing', 'Manajer'] as const
export const stages = ['Penjajakan', 'Penawaran', 'Negosiasi']
export const statuses = ['Baru', 'Sedang dinilai', 'Layak', 'Tidak dilanjutkan'] as const
export const channels = ['Email', 'WhatsApp'] as const
export const groups = ['Terlambat', 'Hari ini', 'Mendatang', 'Menunggu janji', 'Belum terjadwal']
export const blank = 'Tidak diketahui'
export const time = (date?: string | null, full = false) =>
  date
    ? new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: 'numeric',
        month: full ? 'long' : 'short',
        ...(full ? { weekday: 'long', year: 'numeric' } : {}),
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }).format(new Date(date)) + ' WIB'
    : '—'
export const money = (n?: number | null) => (n == null ? '—' : 'Rp' + n.toLocaleString('id-ID'))
export const plus = (iso: string, minutes: number) =>
  new Date(Date.parse(iso) + minutes * 60000).toISOString()
export const local = (iso: string) => plus(iso, 420).slice(0, 16)
export const day = (iso: string) => local(iso).slice(0, 10)
export const utc = (s: string) => new Date(s + ':00+07:00').toISOString()
export function businessDay(at: string, count = 1) {
  while (count > 0) {
    at = plus(at, 1440)
    if (![0, 6].includes(new Date(plus(at, 420)).getUTCDay())) count--
  }
  return at
}
export const phoneKey = (value: string) => value.replace(/\D/g, '').replace(/^0/, '62')
export const emailKey = (value: string) => value.trim().toLowerCase()
export const validEmail = (value: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(value)
export const byId = <T extends { id: string }>(rows: T[], id?: string | null) =>
  rows.find((r) => r.id === id)
export function queue(due: string | null, promise: string | null, kind: string, now: string) {
  if (kind !== 'Baca' && promise && promise > now) return groups[3]
  if (!due) return groups[4]
  return due < now ? groups[0] : day(due) === day(now) ? groups[1] : groups[2]
}

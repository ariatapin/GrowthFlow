import type { Data } from '../server/state'
import { byId, day } from './shared'
export const metrics = [
  'Permintaan unik',
  'Peluang aktif',
  'Menang',
  'Kalah',
  'Tingkat kemenangan',
  'Nilai kontrak',
]
export const initialFilters = { start: '', end: '', owner: '', source: '', campaign: '' }
export function report(d: Data, filter = initialFilters) {
  const { start, end, source, campaign, owner } = filter
  const period = (at: string) => (!start || day(at) >= start) && (!end || day(at) <= end)
  const cohort = d.leads.filter(
    (l) =>
      (!source || l.source === source) &&
      (!campaign || l.campaign === campaign) &&
      (!owner || l.ownerId === owner),
  )
  const ids = new Set(cohort.map((l) => l.id))
  const leads = cohort.filter((l) => period(l.created))
  const deals = d.deals.filter((x) => ids.has(x.leadId))
  const active = deals.filter((x) => !x.closed),
    closed = deals.filter((x) => x.closed && period(x.closed))
  const won = closed.filter((x) => x.stage === 'Menang'),
    lost = closed.filter((x) => x.stage === 'Kalah')
  const rate = closed.length ? Math.round((won.length * 1000) / closed.length) / 10 : null
  const total = won.reduce((a, x) => a + (x.final || 0), 0)
  const jobs = d.jobs.filter(
    (j) => j.decided && period(j.decided) && ids.has(byId(d.deals, j.dealId)!.leadId),
  )
  const sent = jobs.filter((j) => j.status === 'Terkirim').length
  return {
    leads,
    active,
    won,
    lost,
    closed,
    rate,
    total,
    sent,
    stopped: jobs.length - sent,
    contacts: new Set(leads.map((l) => l.contactId)).size,
  }
}

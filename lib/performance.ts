import { day, plus } from './shared'
import { report, initialFilters } from './report'
import type { Data } from '../server/state'

export function performanceFor(d: Data, span: number) {
  const now = d.workspace.now
  const date = (offset: number) => day(plus(now, 1440 * offset))
  const window = (start: number, end: number) =>
    report(d, { ...initialFilters, start: date(start), end: date(end) })
  const summary = window(1 - span, 0)
  const previous = window(1 - 2 * span, -span)
  // The first recorded stage is the conversion, even after subsequent stage changes.
  const starts = new Map<string, string>()
  for (const item of d.history) {
    const first = starts.get(item.dealId)
    if (!first || first > item.at) starts.set(item.dealId, item.at)
  }
  const series = Array.from({ length: span }, (_, i) => {
    const at = date(i + 1 - span)
    const leads = summary.leads.filter((l) => day(l.created) === at)
    const newDeals = d.deals.filter((deal) => day(starts.get(deal.id) ?? deal.since) === at)
    const active = d.deals.filter(
      (deal) =>
        day(starts.get(deal.id) ?? deal.since) <= at && (!deal.closed || day(deal.closed) > at),
    )
    const closed = summary.closed.filter((deal) => day(deal.closed!) <= at)
    const won = closed.filter((deal) => deal.stage === 'Menang')
    return {
      at,
      leads,
      newDeals,
      active,
      rate: closed.length ? (100 * won.length) / closed.length : null,
      total: won.reduce((a, x) => a + (x.final || 0), 0),
    }
  })
  const priorActive = d.deals.filter(
    (deal) =>
      day(starts.get(deal.id) ?? deal.since) <= date(-span) &&
      (!deal.closed || day(deal.closed) > date(-span)),
  ).length
  const change = (current: number | null, before: number | null) =>
    current == null || !before ? null : Math.round(((current - before) * 1000) / before) / 10
  const deltas = [
    change(summary.leads.length, previous.leads.length),
    change(summary.active.length, priorActive),
    change(summary.rate, previous.rate),
    change(summary.total, previous.total),
  ]
  return { summary, series, deltas }
}

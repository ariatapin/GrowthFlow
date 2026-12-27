import type { Contact, Lead, Deal, Consent, Segment, Job, Edition } from '@prisma/client'
import { byId, validEmail } from './shared'
type Audience = {
  contacts: Contact[]
  leads: Lead[]
  deals: Deal[]
  consents: Consent[]
  jobs: Job[]
}
export const render = (s: string, name: string, service: string) =>
  s.replace(/{{(nama|layanan)}}/g, (_, k) => (k === 'nama' ? name.trim() || 'Kak' : service))
export function evaluate(d: Audience, s: Segment) {
  const seen = new Map<string, { contact: Contact; deal: Deal; lead: Lead; reason: string }>()
  const matches = (a: string, b: string) => !a || a.toLowerCase() === b.toLowerCase()
  for (const deal of [...d.deals].sort(
    (a, b) => b.since.localeCompare(a.since) || a.id.localeCompare(b.id),
  )) {
    const lead = byId(d.leads, deal.leadId)!
    if (
      !matches(s.service, lead.service) ||
      !matches(s.source, lead.source) ||
      !matches(s.campaign, lead.campaign) ||
      !matches(s.stage, deal.stage)
    )
      continue
    const contact = byId(d.contacts, lead.contactId)!
    const allows = (channel: string) =>
      d.consents.find((i) => i.contactId === contact.id && i.channel === channel)?.granted
    const job = d.jobs.find((j) => j.dealId === deal.id)
    const reason = deal.closed
      ? 'Peluang ' + deal.stage
      : contact.archived
        ? 'Kontak diarsipkan'
        : !validEmail(contact.email)
          ? 'Alamat email tidak valid'
          : !allows('Email')
            ? 'Izin email tidak aktif'
            : s.channel && !allows(s.channel)
              ? 'Izin ' + s.channel + ' tidak aktif'
              : deal.promise
                ? 'Ada janji kontak'
                : job && job.status !== 'Terjadwal'
                  ? job.reason || job.status
                  : ''
    const previous = seen.get(contact.id)
    if (!previous || (previous.reason && !reason))
      seen.set(contact.id, { contact, deal, lead, reason })
  }
  return [...seen.values()]
}
export function preview(edition: Pick<Edition, 'subject' | 'body'>, contact: Contact, lead: Lead) {
  return {
    email: contact.email,
    subject: render(edition.subject, contact.name, lead.service),
    body: render(edition.body, contact.name, lead.service),
  }
}

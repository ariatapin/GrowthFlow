import { z } from 'zod'
import { allow, check, found, type Context, type Tx } from './db'
import { id, required, text, short } from './contacts'
import { evaluate, preview } from '../lib/segment'
const variables = (s: string) => !/[{}]/.test(s.replace(/{{(nama|layanan)}}/g, ''))
const hint = 'Hanya {{nama}} dan {{layanan}} yang tersedia.'
export const marketingActions = z.discriminatedUnion('action', [
  z.object({
    action: z.literal('segment'),
    id: short,
    name: required,
    service: short,
    source: short,
    stage: short,
    channel: z.enum(['', 'Email', 'WhatsApp']),
    campaign: short,
  }),
  z.object({
    action: z.literal('draft'),
    id: short,
    name: required,
    subject: required.refine(variables, hint),
    body: text.refine(variables, hint),
    segmentId: id,
  }),
  z.object({ action: z.literal('propose'), id }),
  z.object({ action: z.literal('approve'), id }),
  z.object({ action: z.literal('reject'), id, reason: required }),
])
export async function audience(tx: Tx, workspaceId: string) {
  const where = { workspaceId }
  return {
    contacts: await tx.contact.findMany({ where }),
    leads: await tx.lead.findMany({ where }),
    deals: await tx.deal.findMany({ where }),
    consents: await tx.consent.findMany({ where, orderBy: { seq: 'desc' } }),
    jobs: await tx.job.findMany({ where }),
  }
}
export async function marketing(c: Context, p: z.infer<typeof marketingActions>) {
  const { tx, w: workspaceId, me } = c,
    where = { workspaceId, id: p.id }
  allow(c, p.action === 'approve' || p.action === 'reject' ? 'Manajer' : 'Marketing')
  if (p.action === 'segment') {
    const data = {
      name: p.name,
      source: p.source,
      service: p.service,
      channel: p.channel,
      stage: p.stage,
      campaign: p.campaign,
    }
    if (!p.id) return (await tx.segment.create({ data: { workspaceId, ...data } })).id
    found(await tx.segment.findFirst({ where }))
    await tx.segment.update({ where, data: { ...data, version: { increment: 1 } } })
    await tx.edition.updateMany({
      where: {
        workspaceId,
        segmentId: p.id,
        status: { in: ['Disetujui', 'Menunggu persetujuan'] },
      },
      data: { status: 'Kedaluwarsa', reason: 'Aturan segmen berubah' },
    })
    return p.id
  }
  if (p.action === 'draft') {
    const segment = found(await tx.segment.findFirst({ where: { workspaceId, id: p.segmentId } }))
    if (p.id) found(await tx.campaign.findFirst({ where }))
    const campaign = p.id
      ? await tx.campaign.update({ where, data: { name: p.name, version: { increment: 1 } } })
      : await tx.campaign.create({ data: { name: p.name, workspaceId } })
    await tx.edition.create({
      data: {
        workspaceId,
        campaignId: campaign.id,
        subject: p.subject,
        body: p.body,
        number: campaign.version,
        segmentId: p.segmentId,
        segmentVersion: segment.version,
        authorId: me.id,
      },
    })
    return campaign.id
  }
  const ed = found(
    await tx.edition.findFirst({ where, include: { campaign: true, segment: true } }),
  )
  check(
    ed.campaign.version === ed.number && ed.segmentVersion === ed.segment.version,
    'Versi berubah. Simpan draf baru.',
  )
  if (p.action === 'propose') {
    check(ed.status === 'Draf', 'Hanya draf yang dapat diajukan.')
    const rows = evaluate(await audience(tx, workspaceId), ed.segment).filter((r) => !r.reason)
    check(rows.length, 'Belum ada penerima layak.')
    await tx.recipient.createMany({
      data: rows.map(({ contact, deal, lead }) => ({
        workspaceId,
        editionId: ed.id,
        contactId: contact.id,
        dealId: deal.id,
        ...preview(ed, contact, lead),
      })),
    })
    await tx.edition.update({ where, data: { status: 'Menunggu persetujuan' } })
    return
  }
  check(
    ed.status === 'Menunggu persetujuan' && me.id !== ed.authorId,
    'Versi ini tidak dapat ditinjau.',
  )
  await tx.edition.update({
    where,
    data: {
      status: p.action === 'approve' ? 'Disetujui' : 'Ditolak',
      reason: p.action === 'reject' ? p.reason : null,
      reviewerId: me.id,
      reviewed: c.now,
    },
  })
  if (p.action === 'approve') {
    const reviewed = await tx.recipient.findMany({ where: { workspaceId, editionId: ed.id } })
    const rows = evaluate(await audience(tx, workspaceId), ed.segment)
    const ids = reviewed
      .filter((r) => rows.some((x) => x.deal.id === r.dealId && !x.reason))
      .map((r) => r.dealId)
    await tx.job.updateMany({
      where: { workspaceId, status: 'Terjadwal', dealId: { in: ids } },
      data: { editionId: p.id },
    })
  }
}

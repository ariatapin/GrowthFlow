import { type Context, log } from './db'
export async function onReply(c: Context, leadId: string, seq: number) {
  const { tx, w: workspaceId, now } = c
  const deal = await tx.deal.findFirst({
    where: { workspaceId, leadId, sentSeq: { lt: seq }, closed: null },
    include: { lead: true },
  })
  if (!deal) return
  const dealId = deal.id,
    key = 'read-' + dealId
  const job = await tx.job.updateMany({
    where: { workspaceId, dealId, status: 'Terjadwal' },
    data: { decided: now, status: 'Dihentikan', reason: 'Pelanggan membalas setelah penawaran' },
  })
  await tx.task.upsert({
    where: { key },
    update: {},
    create: {
      workspaceId,
      dealId,
      key,
      title: 'Baca balasan pelanggan',
      kind: 'Baca',
      ownerId: deal.ownerId,
      due: now,
    },
  })
  if (job.count)
    await log(
      c,
      deal.lead.contactId,
      'Otomasi',
      'Dihentikan · Pelanggan membalas setelah penawaran',
      dealId,
      true,
    )
}

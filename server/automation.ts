import { z } from 'zod'
import type { Job, Recipient } from '@prisma/client'
import { type Context, check, found, log } from './db'
import { businessDay, plus, validEmail } from '../lib/shared'
import { evaluate, preview } from '../lib/segment'
import { audience } from './campaign'
import { onReply } from './reply'
export const clockAction = z.object({
  action: z.literal('advance'),
  step: z.enum(['minute', 'day', 'before', 'next', 'process']),
})

async function outbox(c: Context, job: Job, r: Recipient) {
  const { tx, w: workspaceId } = c
  await tx.mail.create({
    data: {
      workspaceId,
      jobId: job.id,
      editionId: r.editionId,
      contactId: r.contactId,
      address: r.email,
      at: job.due,
      body: r.body,
      subject: r.subject,
    },
  })
  await log(c, r.contactId, 'Email', 'Kotak keluar simulasi · ' + r.subject, job.dealId, true)
}
async function processJob(c: Context, job: Job) {
  const { w: workspaceId, tx } = c
  const deal = found(
    await tx.deal.findFirst({
      where: { workspaceId, id: job.dealId },
      include: { lead: { include: { contact: true } } },
    }),
  )
  const { lead } = deal,
    { contact } = lead
  async function decide(reason: string, status = 'Diblokir', editionId = job.editionId) {
    await tx.job.update({
      where: { id: job.id },
      data: { status, decided: c.now, reason, editionId },
    })
    await log(c, contact.id, 'Otomasi', status + ' · ' + reason, deal.id, true)
  }
  if (deal.closed) return decide('Peluang sudah ditutup', 'Dibatalkan')
  const response = await tx.message.findFirst({
    where: {
      workspaceId,
      chat: { leadId: lead.id },
      kind: 'Masuk',
      seq: { gt: deal.sentSeq ?? 0 },
    },
  })
  if (response) return onReply(c, lead.id, response.seq)
  if (deal.promise) return decide('Ada janji kontak. Lanjutkan secara manual.', 'Ditahan')
  const data = await audience(tx, workspaceId)
  if (!data.consents.find((i) => i.contactId === contact.id && i.channel === 'Email')?.granted)
    return decide('Izin email tidak aktif atau belum diketahui')
  if (!validEmail(contact.email)) return decide('Alamat email tidak valid')
  if (contact.archived) return decide('Kontak diarsipkan')
  const recipient = await tx.recipient.findFirst({
    where: {
      workspaceId,
      contactId: contact.id,
      dealId: deal.id,
      ...(job.editionId ? { editionId: job.editionId } : { edition: { status: 'Disetujui' } }),
    },
    include: { edition: { include: { campaign: true, segment: true } } },
    orderBy: { id: 'desc' },
  })
  if (!recipient) return decide('Belum ada persetujuan untuk penerima dan peluang ini')
  const ed = recipient.edition
  if (
    ed.status !== 'Disetujui' ||
    ed.number !== ed.campaign.version ||
    ed.segmentVersion !== ed.segment.version
  )
    return decide('Versi kampanye atau segmen berubah')
  const row = evaluate(data, ed.segment).find((x) => x.deal.id === deal.id)
  if (!row || row.reason) return decide(row?.reason || 'Peluang di luar segmen')
  const latest = preview(ed, contact, lead)
  if (
    latest.email !== recipient.email ||
    latest.subject !== recipient.subject ||
    latest.body !== recipient.body
  )
    return decide('Data penerima atau isi pratinjau berubah')
  await outbox(c, job, recipient)
  return decide('Semua syarat terpenuhi', 'Terkirim', ed.id)
}
export async function advance(c: Context, p: z.infer<typeof clockAction>) {
  const { tx, w: workspaceId, now } = c
  const jobs = await tx.job.findMany({
    where: { workspaceId, status: 'Terjadwal' },
    orderBy: [{ due: 'asc' }, { id: 'asc' }],
  })
  const promise = await tx.deal.findFirst({
    where: { workspaceId, closed: null, promise: { gt: now } },
    orderBy: { promise: 'asc' },
  })
  const next = [...jobs.map((j) => j.due), promise?.promise]
    .filter((s): s is string => !!s && s > now)
    .sort()[0]
  let target = now
  if (p.step === 'day') target = businessDay(now)
  if (p.step === 'minute') target = plus(now, 1)
  if (p.step === 'before' || p.step === 'next') {
    check(next, 'Tidak ada jadwal berikutnya.')
    target = p.step === 'before' ? plus(next, -1) : next
    check(target > now, 'Sudah satu menit sebelum jadwal. Gunakan +1 menit.')
  }
  for (const job of jobs) if (job.due <= target) await processJob({ ...c, now: job.due }, job)
  await tx.workspace.update({ where: { id: workspaceId }, data: { now: target } })
}

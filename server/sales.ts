import { z } from 'zod'
import { check, found, dealFor, log, type Context } from './db'
import { id, required, short } from './contacts'
import { businessDay, utc } from '../lib/shared'
const price = z.coerce.number().int().positive().max(999999999999)
const date = short.refine(
  (v) =>
    !v ||
    (/^\d{4}-\d\d-\d\dT([01]\d|2[0-3]):[0-5]\d$/.test(v) &&
      z.string().date().safeParse(v.slice(0, 10)).success),
  'Periksa tanggal dan jam WIB.',
)
export const salesActions = z.discriminatedUnion('action', [
  z.object({ action: z.literal('price'), id, price }),
  z.object({
    action: z.literal('move'),
    id,
    stage: z.enum(['Penjajakan', 'Penawaran', 'Negosiasi']),
  }),
  z.object({ action: z.literal('send'), id }),
  z.object({ action: z.literal('won'), id, final: price }),
  z.object({ action: z.literal('lost'), id, loss: required }),
  z.object({ action: z.literal('promise'), id, due: date }),
  z.object({ action: z.literal('task'), id, title: required, due: date }),
  z.object({ action: z.literal('reschedule'), id, taskId: id, due: date }),
  z.object({ action: z.literal('done'), id, taskId: id }),
])
export async function sales(c: Context, p: z.infer<typeof salesActions>) {
  const { tx, w: workspaceId, seq, now: at } = c
  const deal = await dealFor(c, p.id),
    dealId = deal.id,
    ownerId = deal.ownerId
  const where = { workspaceId, id: dealId }
  const record = (body: string, kind = 'Peluang') => log(c, deal.lead.contactId, kind, body, dealId)
  if (p.action === 'price') {
    check(!deal.sent, 'Penawaran sudah dikirim.')
    await tx.deal.update({ where, data: { price: p.price } })
    return record('Harga penawaran Rp' + p.price.toLocaleString('id-ID'))
  }
  if (p.action === 'send') {
    check(deal.stage === 'Penawaran' && deal.price, 'Masukkan harga dan pilih tahap Penawaran.')
    if (deal.sent) return
    await tx.deal.update({ where, data: { sent: at, sentSeq: seq } })
    await tx.contact.update({ where: { id: deal.lead.contactId }, data: { lastAt: at } })
    const held = !!deal.promise
    await tx.job.create({
      data: {
        workspaceId,
        dealId,
        due: businessDay(at, 2),
        ...(held
          ? { status: 'Ditahan', reason: 'Ada janji kontak. Lanjutkan secara manual.', decided: at }
          : {}),
      },
    })
    return record('Penawaran dikirim · simulasi')
  }
  if (p.action === 'move' || p.action === 'won' || p.action === 'lost') {
    const stage = p.action === 'move' ? p.stage : p.action === 'won' ? 'Menang' : 'Kalah'
    if (stage === deal.stage) return
    await tx.deal.update({
      where,
      data: {
        stage,
        since: at,
        ...(p.action === 'move' ? {} : { closed: at }),
        ...(p.action === 'won' ? { final: p.final } : p.action === 'lost' ? { loss: p.loss } : {}),
      },
    })
    await tx.stage.create({ data: { workspaceId, dealId, stage, seq, at } })
    if (p.action !== 'move') {
      await tx.task.updateMany({ where: { workspaceId, dealId }, data: { done: true } })
      const cancelled = await tx.job.updateMany({
        where: { workspaceId, dealId, status: 'Terjadwal' },
        data: { status: 'Dibatalkan', reason: 'Peluang ditutup · ' + stage, decided: at },
      })
      if (cancelled.count) await record('Peluang ditutup · ' + stage, 'Otomasi')
    }
    return record('Tahap · ' + stage)
  }
  const due = p.action !== 'done' && p.due ? utc(p.due) : null
  if (p.action === 'promise') {
    check(due && due > at, 'Pilih waktu setelah jam demo.', 'due')
    await tx.deal.update({ where, data: { promise: due } })
    await tx.job.updateMany({
      where: { workspaceId, dealId, status: 'Terjadwal' },
      data: {
        status: 'Ditahan',
        reason: 'Ada janji kontak. Lanjutkan secara manual.',
        decided: at,
      },
    })
    await tx.task.updateMany({
      where: {
        workspaceId,
        dealId,
        kind: 'Kontak',
        done: false,
        OR: [{ due: null }, { due: { lt: due } }],
      },
      data: { due },
    })
    const key = 'promise-' + dealId
    await tx.task.upsert({
      where: { key },
      create: {
        workspaceId,
        dealId,
        ownerId,
        key,
        title: 'Janji dengan pelanggan',
        kind: 'Janji',
        due,
      },
      update: { due, done: false },
    })
    return record('Janji kontak · ' + p.due.replace('T', ' ') + ' WIB', 'Tugas')
  }
  if (p.action === 'task') {
    check(!deal.promise || !due || due >= deal.promise, 'Jadwal mendahului janji pelanggan.', 'due')
    await tx.task.create({
      data: { workspaceId, dealId, ownerId, title: p.title, kind: 'Kontak', due },
    })
    return record('Dibuat · ' + p.title, 'Tugas')
  }
  const task = found(
    await tx.task.findFirst({ where: { id: p.taskId, workspaceId, dealId, done: false } }),
  )
  if (p.action === 'reschedule' && task.kind !== 'Baca')
    check(
      task.kind !== 'Janji' && (!deal.promise || !due || due >= deal.promise),
      'Atur janji melalui detail peluang.',
      'due',
    )
  if (task.kind === 'Janji' && task.due) check(task.due <= at, 'Jam janji belum tiba.')
  await tx.task.update({
    where: { id: task.id },
    data: p.action === 'done' ? { done: true } : { due },
  })
  return record((p.action === 'done' ? 'Selesai' : 'Jadwal diubah') + ' · ' + task.title, 'Tugas')
}

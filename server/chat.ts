import { z } from 'zod'
import { check, allow, own, found, seller, leadFor, log, type Context } from './db'
import { required, text, id, short } from './contacts'
import { facts, analyze, amount, labels } from '../lib/analysis'
import { statuses } from '../lib/shared'
import { onReply } from './reply'
export const chatActions = z.discriminatedUnion('action', [
  z.object({ action: z.literal('incoming'), id: short, name: required, body: text, external: id }),
  z.object({ action: z.literal('claim'), id }),
  z.object({ action: z.literal('assign'), id, agentId: id }),
  z.object({ action: z.literal('link'), id, leadId: id, contactId: id }),
  z.object({ action: z.literal('say'), id, kind: z.enum(['Balasan', 'Catatan']), body: text }),
  z.object({ action: z.literal('finish'), id }),
  z.object({ action: z.literal('analyze'), id }),
  z.object({
    action: z.literal('review'),
    id,
    field: z.enum(facts),
    decision: z.enum(['Terima', 'Koreksi', 'Tolak']),
    value: short,
  }),
  z.object({ action: z.literal('qualify'), id, need: text, status: z.enum(statuses), ownerId: id }),
  z.object({ action: z.literal('convert'), id, title: required, next: required }),
])
async function receive(
  c: Context,
  p: { name: string; id: string; external: string; body: string },
) {
  const { tx, w: workspaceId, now: at, seq } = c
  const old = await tx.message.findFirst({
    where: { workspaceId, external: p.external, channel: 'WhatsApp' },
  })
  if (old) return old.chatId
  const chat = p.id
    ? found(await tx.chat.findFirst({ where: { workspaceId, id: p.id } }))
    : await tx.chat.create({ data: { workspaceId, name: p.name, updated: at } })
  const m = await tx.message.create({
    data: {
      chatId: chat.id,
      workspaceId,
      seq,
      at,
      kind: 'Masuk',
      external: p.external,
      body: p.body,
    },
  })
  await tx.chat.update({
    where: { id: chat.id },
    data: { updated: at, status: chat.agentId ? 'Ditangani' : 'Baru' },
  })
  if (chat.contactId) {
    await tx.contact.update({ where: { id: chat.contactId }, data: { lastAt: at } })
    await log(c, chat.contactId, 'Pesan', p.body, m.id, true)
    if (chat.leadId) await onReply(c, chat.leadId, seq)
  }
  return chat.id
}
export async function conversation(c: Context, p: z.infer<typeof chatActions>) {
  const { tx, w: workspaceId, now: at, seq, me } = c
  if (p.action === 'incoming') return receive(c, p)
  allow(c, 'Sales')
  const where = { workspaceId, id: p.id }
  if (p.action === 'qualify' || p.action === 'convert') {
    const lead = await leadFor(c, p.id)
    const existing = lead.listDeallead[0]
    if (existing && p.action === 'convert') return existing.id
    check(!existing && !lead.contact.archived, 'Prospek sudah dikonversi atau kontak diarsipkan.')
    if (p.action === 'qualify') {
      const owner = await seller(c, p.ownerId)
      check(owner.id === me.id, 'Pilih diri Anda sebagai pemilik.', 'ownerId')
      await tx.lead.update({ where, data: { status: p.status, need: p.need, ownerId: p.ownerId } })
      await log(c, lead.contactId, 'Prospek', p.status + ' · ' + p.need, p.id)
      return
    }
    check(
      lead.status === 'Layak' &&
        lead.need.trim().length >= 12 &&
        !/^(berapa|harga|minta harga|info harga)/i.test(lead.need),
      'Lengkapi kebutuhan spesifik dan tandai Layak terlebih dahulu.',
      'need',
    )
    const ownerId = found(lead.ownerId)
    await seller(c, ownerId)
    const deal = await tx.deal.create({
      data: { workspaceId, title: p.title, ownerId, leadId: p.id, since: at },
    })
    await tx.stage.create({ data: { workspaceId, dealId: deal.id, stage: deal.stage, at, seq } })
    await tx.task.create({
      data: {
        workspaceId,
        dealId: deal.id,
        title: p.next,
        kind: 'Kontak',
        ownerId,
        key: 'first-' + deal.id,
      },
    })
    await log(c, lead.contactId, 'Peluang', 'Penjajakan · ' + p.next, deal.id)
    return deal.id
  }
  const chat = found(await tx.chat.findFirst({ where }))
  const event = (body: string) => log(c, chat.contactId, 'Chat', body, chat.id)
  if (p.action === 'claim') {
    const change = await tx.chat.updateMany({
      where: { ...where, status: 'Baru', agentId: null },
      data: { agentId: me.id, status: 'Ditangani' },
    })
    check(change.count, 'Chat sudah diambil agen lain. Muat ulang.', '', 409)
    return event('Diambil ' + me.name)
  }
  check(
    chat.agentId === me.id && chat.status === 'Ditangani',
    'Ambil chat ini atau minta agen mengalihkannya.',
    '',
    403,
  )
  if (p.action === 'assign') {
    const agent = await seller(c, p.agentId)
    await tx.chat.update({ where, data: { agentId: agent.id } })
    return event('Dialihkan dari ' + me.name + ' ke ' + agent.name)
  }
  if (p.action === 'finish') {
    await tx.chat.update({ where, data: { status: 'Selesai' } })
    return event('Percakapan diselesaikan')
  }
  if (p.action === 'link') {
    check(!chat.leadId, 'Chat sudah ditautkan.')
    const l = await leadFor(c, p.leadId)
    check(l.contactId === p.contactId && !l.contact.archived, 'Periksa profil yang dipilih.')
    await tx.chat.update({ where, data: { contactId: l.contactId, leadId: l.id } })
    if (!l.ownerId) await tx.lead.update({ where: { id: l.id }, data: { ownerId: me.id } })
    const messages = await tx.message.findMany({
      where: { workspaceId, chatId: p.id },
      orderBy: { seq: 'asc' },
    })
    for (const m of messages) {
      await tx.event.create({
        data: {
          workspaceId,
          contactId: l.contactId,
          at: m.at,
          seq: m.seq,
          kind: m.kind === 'Catatan' ? 'Catatan' : 'Pesan',
          ref: m.id,
          body: m.body,
          actorId: m.authorId,
        },
      })
      if (m.kind === 'Masuk') await onReply(c, l.id, m.seq)
    }
    const last = messages.filter((m) => m.kind !== 'Catatan').at(-1)
    if (last && (!l.contact.lastAt || last.at > l.contact.lastAt))
      await tx.contact.update({ where: { id: l.contactId }, data: { lastAt: last.at } })
    return log(c, l.contactId, 'Chat', 'Ditautkan oleh ' + me.name + ' · ' + l.service, p.id)
  }
  if (p.action === 'say') {
    const m = await tx.message.create({
      data: { workspaceId, chatId: p.id, kind: p.kind, body: p.body, authorId: me.id, at, seq },
    })
    if (p.kind === 'Balasan') {
      await tx.chat.update({ where, data: { updated: at } })
      if (chat.contactId)
        await tx.contact.update({ where: { id: chat.contactId }, data: { lastAt: at } })
    }
    return log(c, chat.contactId, p.kind === 'Catatan' ? 'Catatan' : 'Pesan', p.body, m.id)
  }
  const lead = await leadFor(c, found(chat.leadId))
  own(c, lead.ownerId)
  if (p.action === 'analyze') {
    const messages = await tx.message.findMany({
      where: { workspaceId, chatId: p.id, kind: 'Masuk' },
      orderBy: { seq: 'asc' },
    })
    for (const suggestion of analyze(messages)) {
      const data = { workspaceId, leadId: lead.id, ...suggestion }
      await tx.suggestion.upsert({
        where: { leadId_field: { leadId: lead.id, field: suggestion.field } },
        create: data,
        update: { ...data, confirmed: null },
      })
    }
    return event('Ringkasan AI simulasi diperbarui')
  }
  const unique = { leadId_field: { leadId: lead.id, field: p.field } }
  const item = await tx.suggestion.findUnique({ where: unique })
  const confirmed = p.decision === 'Tolak' ? null : p.decision === 'Terima' ? item?.value : p.value
  if (p.decision !== 'Tolak') {
    check(confirmed, 'Isi nilai koreksi atau periksa bukti.', 'value')
    const budget = amount(confirmed)
    if (p.field === 'budget')
      check(
        /\d/.test(confirmed) && (budget === null || (Number.isSafeInteger(budget) && budget > 0)),
        'Masukkan anggaran dalam rupiah.',
        'value',
      )
    await tx.lead.update({
      where: { id: lead.id },
      data: p.field === 'budget' ? { budget, budgetText: confirmed } : { [p.field]: confirmed },
    })
  }
  const data = { confirmed, decision: p.decision }
  await tx.suggestion.upsert({
    where: unique,
    create: { workspaceId, leadId: lead.id, field: p.field, quote: '', value: '', ...data },
    update: data,
  })
  return log(
    c,
    lead.contactId,
    'Prospek',
    labels[p.field] + ' · ' + p.decision + ' · ' + (confirmed || '—'),
    lead.id,
  )
}

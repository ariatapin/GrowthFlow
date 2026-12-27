import { z } from 'zod'
import { allow, check, found, log, type Context } from './db'
import { blank, channels, phoneKey, emailKey, roles, validEmail } from '../lib/shared'

export const short = z.string().trim().max(160)
export const required = short.min(1, 'Kolom ini wajib diisi.')
export const text = z.string().trim().min(1, 'Tuliskan isi terlebih dahulu.').max(4000)
export const id = required
export const phone = short.refine(
  (v) => !v || (/^[+\d ()-]+$/.test(v) && /^628\d{7,12}$/.test(phoneKey(v))),
  'Gunakan nomor seluler 08 atau +628 yang valid.',
)
const email = short.refine((v) => !v || validEmail(v), 'Periksa alamat email.')
const person = { name: required, email, phone }
export const intake = z
  .object({
    ...person,
    key: id,
    company: required,
    service: required,
    need: text,
    deadline: short,
    source: short,
    medium: short,
    campaign: short,
    term: short,
    content: short,
    emailOpt: z.boolean(),
    waOpt: z.boolean(),
  })
  .superRefine((p, ctx) => {
    for (const field of ['email', 'phone'] as const)
      if (!p[field])
        ctx.addIssue({ code: 'custom', path: [field], message: 'Kolom ini wajib diisi.' })
    if (p.deadline && !z.string().date().safeParse(p.deadline).success)
      ctx.addIssue({ code: 'custom', path: ['deadline'], message: 'Tanggal tidak valid.' })
  })
export const people = z.discriminatedUnion('action', [
  z.object({ action: z.literal('company'), id: short, name: required, sector: short }),
  z.object({
    action: z.literal('contact'),
    id: short,
    ...person,
    companyId: short,
    separate: z.boolean(),
  }),
  z.object({
    action: z.literal('archive'),
    id,
    kind: z.enum(['contact', 'company']),
    archived: z.boolean(),
  }),
  z.object({ action: z.literal('consent'), id, channel: z.enum(channels), granted: z.boolean() }),
  z.object({
    action: z.literal('invite'),
    name: required,
    email: required.email(),
    role: z.enum(roles),
  }),
  z.object({ action: z.literal('member'), id, active: z.boolean() }),
])

async function consent(
  c: Context,
  contactId: string,
  channel: string,
  granted: boolean,
  source: string,
) {
  const { tx, w: workspaceId, now: at, seq } = c
  const record = await tx.consent.create({
    data: { workspaceId, contactId, channel, granted, at, seq, source },
  })
  await log(
    c,
    contactId,
    'Izin',
    channel + ' · ' + (granted ? 'Diberikan' : 'Dicabut') + ' · ' + source + ' · v1',
    record.id,
    source === 'Formulir',
  )
  if (!granted && channel === 'Email') {
    const jobs = await tx.job.findMany({
      where: { workspaceId, status: 'Terjadwal', deal: { lead: { contactId } } },
    })
    for (const job of jobs) {
      await tx.job.update({
        where: { id: job.id },
        data: { status: 'Dibatalkan', decided: at, reason: 'Izin email dicabut' },
      })
      await log(c, contactId, 'Otomasi', 'Izin email dicabut', job.dealId)
    }
  }
}
export async function submit(c: Context, p: z.infer<typeof intake>) {
  const { tx, w: workspaceId, now: created } = c
  check(workspaceId === 'utama', 'Formulir hanya untuk ruang utama.')
  if (await tx.lead.findUnique({ where: { workspaceId_key: { workspaceId, key: p.key } } })) return
  const mail = emailKey(p.email),
    number = phoneKey(p.phone),
    source = p.source || blank
  // Hanya gunakan kembali identitas tunggal yang cocok di ketiga atribut.
  const matches = await tx.contact.findMany({
    where: { workspaceId, emailKey: mail, phoneKey: number, name: p.name, archived: false },
  })
  let contact = matches.length === 1 ? matches[0] : null
  if (!contact) {
    const company =
      (await tx.company.findFirst({ where: { workspaceId, name: p.company, archived: false } })) ??
      (await tx.company.create({ data: { workspaceId, name: p.company } }))
    contact = await tx.contact.create({
      data: {
        workspaceId,
        companyId: company.id,
        name: p.name,
        email: p.email,
        emailKey: mail,
        phone: p.phone,
        phoneKey: number,
        source,
        campaign: p.campaign,
      },
    })
  }
  const contactId = contact.id
  const lead = await tx.lead.create({
    data: {
      workspaceId,
      contactId,
      key: p.key,
      created,
      service: p.service,
      need: p.need,
      source,
      campaign: p.campaign,
      medium: p.medium,
      term: p.term,
      content: p.content,
      deadline: p.deadline,
      original: JSON.stringify(p),
    },
  })
  await tx.contact.update({ where: { id: contactId }, data: { lastAt: created } })
  await log(
    c,
    contactId,
    'Formulir',
    p.service + ' · ' + source + ' · ' + (p.campaign || blank),
    lead.id,
    true,
  )
  if (p.emailOpt) await consent(c, contactId, 'Email', true, 'Formulir')
  if (p.waOpt) await consent(c, contactId, 'WhatsApp', true, 'Formulir')
}
export async function manage(c: Context, p: z.infer<typeof people>) {
  const { tx, w: workspaceId } = c
  if (p.action === 'invite' || p.action === 'member') {
    allow(c, 'Admin')
    if (p.action === 'invite') {
      check(
        !(await tx.member.findFirst({ where: { workspaceId, email: emailKey(p.email) } })),
        'Sudah diundang.',
        'email',
      )
      await tx.member.create({
        data: {
          workspaceId,
          name: p.name,
          email: emailKey(p.email),
          role: p.role,
          demo: false,
          active: false,
        },
      })
    } else {
      const member = found(await tx.member.findFirst({ where: { workspaceId, id: p.id } }))
      check(member.id !== c.me.id, 'Anda sedang memakai identitas ini.')
      if (!p.active)
        check(
          !(await tx.deal.count({ where: { workspaceId, ownerId: p.id, closed: null } })) &&
            !(await tx.chat.count({
              where: { workspaceId, agentId: p.id, status: 'Ditangani' },
            })) &&
            !(await tx.lead.count({
              where: { workspaceId, ownerId: p.id, listDeallead: { none: {} } },
            })),
          'Masih ada tanggung jawab aktif.',
        )
      await tx.member.update({ where: { id: p.id }, data: { active: p.active } })
      if (!p.active) await tx.session.deleteMany({ where: { workspaceId, memberId: p.id } })
    }
    return
  }
  if (p.action === 'consent') {
    found(await tx.contact.findFirst({ where: { workspaceId, id: p.id } }))
    return consent(c, p.id, p.channel, p.granted, 'Simulasi pelanggan')
  }
  allow(c, 'Admin', 'Sales')
  const where = { id: p.id, workspaceId }
  if (p.action === 'archive') {
    const data = { archived: p.archived }
    if (p.kind === 'contact') {
      found(await tx.contact.findFirst({ where }))
      await tx.contact.update({ where, data })
      await log(c, p.id, 'Kontak', p.archived ? 'Diarsipkan' : 'Dipulihkan')
    } else {
      found(await tx.company.findFirst({ where }))
      await tx.company.update({ where, data })
    }
    return
  }
  if (p.action === 'company') {
    const data = { workspaceId, name: p.name, sector: p.sector }
    if (p.id) {
      found(await tx.company.findFirst({ where }))
      await tx.company.update({ where, data })
    } else await tx.company.create({ data })
    return
  }
  if (p.companyId)
    found(await tx.company.findFirst({ where: { workspaceId, id: p.companyId, archived: false } }))
  if (p.id) found(await tx.contact.findFirst({ where }))
  const data = {
    workspaceId,
    companyId: p.companyId || null,
    name: p.name,
    email: p.email,
    phone: p.phone,
    emailKey: emailKey(p.email),
    phoneKey: phoneKey(p.phone),
  }
  const duplicate = await tx.contact.findFirst({
    where: {
      workspaceId,
      id: { not: p.id },
      OR: [
        ...(p.email ? [{ emailKey: data.emailKey }] : []),
        ...(p.phone ? [{ phoneKey: data.phoneKey }] : []),
      ],
    },
  })
  check(!duplicate || p.separate, 'Ada profil serupa. Konfirmasi pilihan Anda.', 'phone', 409)
  const contact = p.id
    ? await tx.contact.update({ where, data })
    : await tx.contact.create({ data: { ...data, source: blank, campaign: '' } })
  await log(c, contact.id, 'Kontak', p.id ? 'Profil diperbarui' : 'Profil dibuat')
  return contact.id
}

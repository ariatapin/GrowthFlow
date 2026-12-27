import { type Tx, found } from './db'
export async function snapshot(tx: Tx, id: string) {
  const me = found(await tx.member.findFirst({ where: { id, demo: true, active: true } }))
  const workspaceId = me.workspaceId,
    where = { workspaceId },
    sales = me.role === 'Sales'
  const workspace = found(await tx.workspace.findUnique({ where: { id: workspaceId } }))
  const identities = await tx.member.findMany({
    where: { demo: true, active: true },
    select: { id: true, name: true, role: true, workspace: { select: { name: true } } },
    orderBy: { workspaceId: 'desc' },
  })
  const leads = await tx.lead.findMany({
    where: { workspaceId, ...(sales ? { OR: [{ ownerId: id }, { ownerId: null }] } : {}) },
    orderBy: [{ created: 'desc' }, { id: 'desc' }],
  })
  const leadId = { in: leads.map((l) => l.id) }
  const deals = await tx.deal.findMany({
    where: { workspaceId, leadId },
    orderBy: [{ since: 'desc' }, { id: 'desc' }],
  })
  const dealId = { in: deals.map((d) => d.id) }
  const team = { workspaceId: sales ? '' : workspaceId }
  const messages = await tx.message.findMany({
    where: {
      workspaceId,
      ...(!['Sales', 'Manajer', 'Admin'].includes(me.role) ? { kind: { not: 'Catatan' } } : {}),
    },
    orderBy: { seq: 'asc' },
  })
  const events = await tx.event.findMany({
    where: { workspaceId, ...(me.role === 'Marketing' ? { kind: { not: 'Catatan' } } : {}) },
    orderBy: [{ seq: 'desc' }, { at: 'desc' }],
  })
  return {
    me,
    workspace,
    identities,
    leads,
    deals,
    events,
    messages,
    members: await tx.member.findMany({ where }),
    contacts: await tx.contact.findMany({ where, orderBy: { name: 'asc' } }),
    companies: await tx.company.findMany({ where, orderBy: { name: 'asc' } }),
    consents: await tx.consent.findMany({ where, orderBy: { seq: 'desc' } }),
    chats: await tx.chat.findMany({ where, orderBy: { updated: 'desc' } }),
    suggestions: await tx.suggestion.findMany({ where: { workspaceId, leadId } }),
    history: await tx.stage.findMany({ where: { workspaceId, dealId }, orderBy: { seq: 'asc' } }),
    tasks: await tx.task.findMany({ where: { workspaceId, dealId }, orderBy: { due: 'asc' } }),
    segments: await tx.segment.findMany({ where: team }),
    campaigns: await tx.campaign.findMany({ where: team }),
    editions: await tx.edition.findMany({ where: team }),
    recipients: await tx.recipient.findMany({ where: team }),
    jobs: await tx.job.findMany({ where: { workspaceId, dealId }, orderBy: { due: 'asc' } }),
    mails: await tx.mail.findMany({
      where: { workspaceId, job: { dealId } },
      orderBy: { at: 'desc' },
    }),
  }
}
export type Data = Awaited<ReturnType<typeof snapshot>>

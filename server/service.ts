import { z } from 'zod'
import { clockAction, advance } from './automation'
import { marketingActions, marketing } from './campaign'
import { salesActions, sales } from './sales'
import { chatActions, conversation } from './chat'
import { randomUUID } from 'node:crypto'
import { db, check, found, type Context, type Tx } from './db'
import { snapshot } from './state'
import { seed } from './seed'
import { id, people, manage, intake, submit } from './contacts'

const actions = z.discriminatedUnion('action', [
  clockAction,
  ...marketingActions.options,
  ...salesActions.options,
  ...chatActions.options,
  ...people.options,
  z.object({ action: z.literal('switch'), id }),
  z.object({ action: z.literal('reset'), confirm: z.literal('RESET') }),
])
export async function execute(c: Context, raw: unknown) {
  const p = actions.parse(raw)
  if (p.action === 'switch' || p.action === 'reset') return
  switch (p.action) {
    case 'advance':
      return advance(c, p)
    case 'incoming':
    case 'claim':
    case 'link':
    case 'say':
    case 'assign':
    case 'finish':
    case 'analyze':
    case 'review':
    case 'qualify':
    case 'convert':
      return conversation(c, p)
    case 'price':
    case 'send':
    case 'move':
    case 'won':
    case 'lost':
    case 'task':
    case 'done':
    case 'reschedule':
    case 'promise':
      return sales(c, p)
    case 'draft':
    case 'propose':
    case 'approve':
    case 'reject':
    case 'segment':
      return marketing(c, p)
    default:
      return manage(c, p)
  }
}
export async function context(tx: Tx, memberId: string, version?: number): Promise<Context> {
  const me = found(await tx.member.findFirst({ where: { id: memberId, demo: true, active: true } }))
  const w = me.workspaceId
  const ws = await tx.workspace.update({ where: { id: w }, data: { revision: { increment: 1 } } })
  check(
    version === undefined || version === ws.revision - 1,
    'Data sudah berubah. Muat ulang lalu coba lagi.',
    '',
    409,
  )
  return { tx, me, w, now: ws.now, seq: ws.revision }
}
export async function request(raw: unknown) {
  const p = intake.parse(raw)
  return db.$transaction(async (tx) => {
    const space = found(await tx.workspace.findUnique({ where: { id: 'utama' } }))
    const me = found(await tx.member.findUnique({ where: { id: 'admin' } }))
    await tx.workspace.update({ where: { id: 'utama' }, data: { revision: { increment: 1 } } })
    await submit({ tx, me, w: 'utama', now: space.now, seq: space.revision + 1 }, p)
  })
}
export async function session(token: string, raw?: unknown) {
  return db.$transaction(async (tx) => {
    const existing = await tx.session.findFirst({
      where: { id: token, expires: { gt: Date.now() }, member: { active: true, demo: true } },
    })
    let current = existing?.memberId ?? 'sales',
      key = existing?.id,
      result: string | void = undefined
    if (raw) {
      const p = actions.parse(raw)
      if (p.action === 'switch') {
        current = p.id
        key = undefined
      } else {
        check(existing, 'Sesi telah berakhir. Muat ulang.', '', 401)
        const version = z
          .number()
          .int()
          .nonnegative()
          .parse((raw as { revision?: number }).revision)
        if (p.action === 'reset') {
          check(existing.workspaceId === 'utama', 'Reset hanya dari ruang utama.')
          await seed(tx, true)
          key = undefined
          current = 'sales'
        } else result = await execute(await context(tx, current, version), p)
      }
    }
    if (!key) {
      const m = found(
        (await tx.member.findFirst({ where: { id: current, demo: true, active: true } })) ??
          (!raw
            ? await tx.member.findFirst({
                where: { demo: true, active: true, workspaceId: 'utama' },
              })
            : null),
      )
      current = m.id
      key = randomUUID()
      if (existing) await tx.session.deleteMany({ where: { id: existing.id } })
      await tx.session.deleteMany({ where: { expires: { lt: Date.now() } } })
      await tx.session.create({
        data: {
          id: key,
          memberId: current,
          workspaceId: m.workspaceId,
          expires: Date.now() + 86400000,
        },
      })
    }
    return { key, result, data: await snapshot(tx, current) }
  })
}

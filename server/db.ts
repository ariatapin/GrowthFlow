import { PrismaClient, type Prisma, type Member } from '@prisma/client'
import { resolve } from 'node:path'

const name = process.env.GF_DATABASE || 'growthflow'
if (!['growthflow', 'unit', 'browser', 'clean'].includes(name))
  throw Error('Basis data tidak dikenal')
export const dbPath = resolve('.local', name + '.db')
export const marker = 'growthflow-local-v1-' + name
const globalDB = globalThis as typeof globalThis & { growthDB?: PrismaClient }
export const db = (globalDB.growthDB ??= new PrismaClient({
  datasourceUrl: 'file:' + dbPath.replaceAll('\\', '/') + '?connection_limit=1&socket_timeout=20',
  transactionOptions: { maxWait: 20000, timeout: 30000 },
}))
export type Tx = Prisma.TransactionClient
export type Context = { tx: Tx; me: Member; w: string; now: string; seq: number }
export class Problem extends Error {
  constructor(
    message: string,
    public field = '',
    public code = 400,
  ) {
    super(message)
  }
}
export function check(value: unknown, message: string, field = '', code = 400): asserts value {
  if (!value) throw new Problem(message, field, code)
}
export function allow(c: Context, ...roles: string[]) {
  check(roles.includes(c.me.role), 'Akses terbatas. Pilih peran yang sesuai.', '', 403)
}
export function own(c: Context, owner: string | null) {
  allow(c, 'Sales')
  check(!owner || owner === c.me.id, 'Data ini ditangani Sales lain.', '', 403)
}
export function found<T>(item: T | null | undefined): T {
  check(item, 'Data tidak tersedia di ruang ini. Muat ulang.', '', 404)
  return item
}
export async function log(
  c: Context,
  contactId: string | null,
  kind: string,
  body: string,
  ref?: string,
  publicAction = false,
) {
  if (contactId)
    await c.tx.event.create({
      data: {
        workspaceId: c.w,
        contactId,
        kind,
        body,
        ref,
        seq: c.seq,
        at: c.now,
        actorId: publicAction ? null : c.me.id,
      },
    })
}
export async function seller(c: Context, id: string) {
  return found(
    await c.tx.member.findFirst({ where: { id, workspaceId: c.w, role: 'Sales', active: true } }),
  )
}
export async function leadFor(c: Context, id: string) {
  const lead = found(
    await c.tx.lead.findFirst({
      where: { workspaceId: c.w, id },
      include: { contact: true, listDeallead: true },
    }),
  )
  own(c, lead.ownerId)
  return lead
}
export async function dealFor(c: Context, id: string) {
  const deal = found(
    await c.tx.deal.findFirst({ where: { workspaceId: c.w, id }, include: { lead: true } }),
  )
  own(c, deal.ownerId)
  check(!deal.closed, 'Peluang ini sudah ditutup.')
  return deal
}

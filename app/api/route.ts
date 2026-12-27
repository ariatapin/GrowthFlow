import { NextRequest, NextResponse } from 'next/server'
import { ZodError } from 'zod'
import { Problem, check, db } from '../../server/db'
import { session, request } from '../../server/service'
export const runtime = 'nodejs'
export async function POST(req: NextRequest) {
  try {
    check(
      req.headers.get('content-type') === 'application/json' &&
        (!req.headers.get('origin') ||
          new URL(req.headers.get('origin')!).host === req.headers.get('host')),
      'Permintaan tidak valid.',
      '',
      403,
    )
    const content = await req.text()
    check(content.length <= 18000, 'Isian terlalu panjang.')
    const raw = JSON.parse(content)
    if (raw?.action === 'clock')
      return NextResponse.json({
        now: (await db.workspace.findUniqueOrThrow({ where: { id: 'utama' } })).now,
      })
    if (raw?.action === 'request') {
      await request(raw)
      return NextResponse.json({ ok: true })
    }
    const { key, ...payload } = await session(
      req.cookies.get('gf')?.value || '',
      raw?.action === 'load' ? undefined : raw,
    )
    const res = NextResponse.json(payload)
    res.cookies.set('gf', key, { httpOnly: true, sameSite: 'strict', path: '/', maxAge: 86400 })
    return res
  } catch (e) {
    if (e instanceof ZodError) {
      const fields = Object.fromEntries(
        e.issues.map((i) => [
          i.path[0],
          i.code === 'custom' ||
          i.message === 'Kolom ini wajib diisi.' ||
          i.message.startsWith('Tuliskan')
            ? ' ' + i.message
            : i.code === 'too_big'
              ? 'Isian terlalu panjang atau nilainya terlalu besar.'
              : i.code === 'too_small'
                ? 'Isi dengan nilai positif.'
                : 'Periksa format isian.',
        ]),
      )
      return NextResponse.json(
        { error: 'Periksa kembali data yang diisi.', fields },
        { status: 400 },
      )
    }
    if (e instanceof Problem)
      return NextResponse.json(
        { error: e.message, fields: { [e.field]: e.message } },
        { status: e.code },
      )
    if (e instanceof SyntaxError)
      return NextResponse.json({ error: 'Permintaan tidak valid.' }, { status: 400 })
    console.error(e)
    return NextResponse.json(
      { error: 'Data belum dapat diproses. Muat ulang dan coba lagi.' },
      { status: 500 },
    )
  }
}

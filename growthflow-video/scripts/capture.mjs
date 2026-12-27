// Deliberately run the real domain code in a new, private SQLite directory.
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'
const root = fileURLToPath(new URL('../', import.meta.url))
const app = createRequire(path.resolve(root, '../package.json'))
const node = path.resolve(root, '../node_modules/node-win-x64/bin/node.exe')
if (Number(process.versions.node.split('.')[0]) < 22 && fs.existsSync(node)) {
  process.exit(spawnSync(node, [process.argv[1]], { stdio: 'inherit' }).status ?? 1)
}
const dir = path.join(root, 'public/screens')
fs.mkdirSync(dir, { recursive: true })
fs.mkdirSync(path.join(root, 'src'), { recursive: true })
fs.cpSync(path.resolve(root, '../public/brand'), path.join(root, 'public/brand'), {
  recursive: true,
})
fs.copyFileSync(path.resolve(root, '../app/icon.svg'), path.join(root, 'public/brand/logo.svg'))
const sandbox = fs.mkdtempSync(path.join(root, '.capture-'))
fs.cpSync(path.resolve(root, '../prisma/migrations'), path.join(sandbox, 'prisma/migrations'), {
  recursive: true,
})
process.chdir(sandbox)
process.env.GF_DATABASE = 'clean'
app('tsx/cjs')
const { migrate } = app('./scripts/migrate.ts')
const { db } = app('./server/db.ts')
const { seed } = app('./server/seed.ts')
const { request, session } = app('./server/service.ts')
const { chromium } = app('playwright')
const edge = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const browser = await chromium.launch(fs.existsSync(edge) ? { executablePath: edge } : {})
try {
  migrate()
  await db.$transaction((tx) => seed(tx))
  let state = await session('')
  const act = async (action, args = {}) => {
    state = await session(state.key, { action, ...args, revision: state.data.workspace.revision })
    return state.result
  }
  const p = await browser.newPage({
    viewport: { width: 1440, height: 960 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  await p.route('**/*', (r) => {
    const u = new URL(r.request().url())
    if (u.origin !== 'http://127.0.0.1:3000') return r.abort()
    if (u.pathname === '/api') return r.fulfill({ json: { data: state.data } })
    return r.continue()
  })
  const shot = async (hash, name) => {
    await p.goto('http://127.0.0.1:3000/?take=' + name + '#' + hash, {
      waitUntil: 'domcontentloaded',
      timeout: 90000,
    })
    await p.locator('.page h1').first().waitFor()
    await p.evaluate(() => document.fonts.ready)
    await p.mouse.move(0, 0)
    await p.screenshot({ path: path.join(dir, name + '.png'), animations: 'disabled' })
    console.log(name, await p.locator('.page h1').first().innerText())
  }
  await shot('home', 'dashboard')
  const graph = await p
    .locator('.plot svg')
    .evaluate((el) =>
      [...el.querySelectorAll('g')].map((g) => g.querySelectorAll('path')[1].getAttribute('d')),
    )
  const kpi = await p.locator('.stat .big').allTextContents()
  if (kpi.join('/') !== '128/36/64%/Rp186 jt') throw Error('Unexpected KPI: ' + kpi)
  const name = 'Rani Prameswari',
    first = 'Halo, saya ingin membuat website.',
    second = 'Saya perlu katalog web untuk produk kami. Anggaran Rp15.000.000.'
  await request({
    key: 'video',
    name,
    company: 'PT Contoh Nusantara',
    phone: '080000000099',
    email: 'rani@example.com',
    service: 'Katalog web',
    need: second,
    source: 'Instagram Ads',
    campaign: 'web-desember',
    medium: 'paid_social',
    term: '',
    content: '',
    deadline: '',
    emailOpt: true,
    waOpt: false,
  })
  state = await session(state.key)
  const id = await act('incoming', { name, body: first, external: 'ad', id: '' })
  await shot('inbox/' + id, 'inbox')
  const lead = state.data.leads.find((l) => l.campaign === 'web-desember')
  await act('claim', { id })
  await act('link', { id, leadId: lead.id, contactId: lead.contactId })
  await act('incoming', { id, name, body: second, external: 'budget' })
  await act('analyze', { id })
  await act('review', { id, field: 'budget', decision: 'Terima', value: '' })
  await act('qualify', { id: lead.id, ownerId: 'sales', need: second, status: 'Layak' })
  const deal = await act('convert', {
    id: lead.id,
    title: 'Katalog web · PT Contoh Nusantara',
    next: 'Konsultasi proyek',
  })
  await act('price', { id: deal, price: 12000000 })
  await shot('board', 'pipeline')
  for (const stage of ['Penawaran', 'Negosiasi']) await act('move', { id: deal, stage })
  await act('won', { id: deal, final: 12000000 })
  const other = state.data.chats.find((c) => c.name === 'Reza Aditya')
  const opportunity = state.data.deals.find((d) => d.leadId === other.leadId)
  await act('send', { id: opportunity.id })
  await act('incoming', {
    id: other.id,
    name: other.name,
    external: 'response',
    body: 'Besok kita diskusi, ya.',
  })
  const job = state.data.jobs.find((j) => j.dealId === opportunity.id)
  if (job.status !== 'Dihentikan' || state.data.mails.length) throw Error('Cek otomasi')
  await shot('auto', 'automation')
  await shot('home', 'final')
  fs.writeFileSync(
    path.join(root, 'src/demo.json'),
    JSON.stringify(
      {
        graph,
        kpi,
        name,
        first,
        second,
        budget: state.data.leads.find((l) => l.id === lead.id).budget,
        contract: state.data.deals.find((d) => d.id === deal).final,
        other: other.name,
        reason: job.reason,
      },
      null,
      2,
    ),
  )
} finally {
  await browser.close()
  await db.$disconnect()
}

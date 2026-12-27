import { test, expect, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'
import type { AxeResults } from 'axe-core'
import { sampleUrl } from '../lib/shared'
const button = (p: Page, name: string) => p.getByRole('button', { name, exact: true })
const click = async (p: Page, name: string) => {
  await button(p, name).click()
  await expect(p.locator('main')).not.toHaveAttribute('aria-busy', 'true')
  await expect(p.locator('.failure')).toHaveCount(0)
}
const navigate = async (p: Page, to: string) => {
  await p.evaluate((hash) => (location.hash = hash), to)
  await expect(p).toHaveURL(new RegExp('#' + to + '$'))
  await expect(p.locator('main')).toHaveAttribute('aria-busy', 'false')
}
const identity = async (p: Page, id: string) => {
  const name = (
    { market: 'Sari Ayu', manager: 'Adi Bima', sales: 'Nara Putri', tester: 'Dita Uji' } as Record<
      string,
      string
    >
  )[id]
  if ((p.viewportSize()?.width || 1440) <= 1000) await button(p, 'Buka navigasi').click()
  await button(p, 'Identitas demo').click()
  await p.locator('dialog .roleBtn').filter({ hasText: name }).click()
  await expect(p.locator('aside .user')).toContainText(name)
  await expect(p.locator('dialog')).toHaveCount(0)
  await expect(p.locator('main')).toHaveAttribute('aria-busy', 'false')
}
test.beforeEach(async ({ page }) => {
  page.on('dialog', (d) => d.accept())
  await page.route('**/*', (r) => {
    const url = new URL(r.request().url())
    if (url.hostname !== '127.0.0.1') throw Error('Permintaan luar ' + url.hostname)
    return r.continue()
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Ringkasan' })).toBeVisible()
  await navigate(page, 'settings')
  await button(page, 'Reset demo').click()
  await expect(page.getByRole('heading', { name: 'Ringkasan' })).toBeVisible()
  await expect(page.locator('.clock')).toHaveAttribute('aria-label', /7 Desember 2026/)
})
test('Tampilan dan navigasi', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  const violations: string[] = []
  mkdirSync('docs/qa', { recursive: true })
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  for (const [width, height] of [
    [1440, 900],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.evaluate(() => document.fonts.ready)
    await expect(page.locator('.toast')).toHaveCount(0)
    await page.screenshot({ path: 'docs/qa/' + width + '.png', fullPage: true })
    await expect(page.getByRole('heading', { name: 'Agenda hari ini' })).toBeVisible()
    if (width === 390) {
      await button(page, 'Buka navigasi').click()
      await page.keyboard.press('Escape')
      await expect(page.locator('aside')).not.toBeVisible()
    }
    for (const path of [
      'home',
      'inbox',
      'contacts',
      'leads',
      'board',
      'agenda',
      'campaign',
      'auto',
      'settings',
    ]) {
      await navigate(page, path)
      await expect(page.locator('nav [aria-current]')).toHaveAttribute('href', '#' + path)
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        path,
      ).toBeLessThanOrEqual(width)
      if (width === 1440) {
        await page.screenshot({ path: 'docs/qa/' + path + '.png' })
        const results = await page.evaluate(async () => {
          const a = (window as unknown as { axe: { run: () => Promise<AxeResults> } }).axe
          return (await a.run()).violations.map((v) => [
            v.id,
            v.nodes.slice(0, 2).map((n) => n.target),
          ])
        })
        if (results.length) violations.push(path + JSON.stringify(results))
      }
    }
    await navigate(page, 'home')
  }
  await page.keyboard.press('Tab')
  expect(await page.evaluate(() => !!document.querySelector(':focus-visible'))).toBe(true)
  expect(errors).toEqual([])
  expect(violations).toEqual([])
})
test('Laporan kampanye dan validasi', async ({ page }) => {
  await identity(page, 'manager')
  await navigate(page, 'home/report')
  await page.getByLabel('Kampanye akuisisi').selectOption('uji-konversi')
  await expect(page.locator('.metrics')).toContainText('40%')
  await page.locator('.metrics button').last().click()
  await expect(page.locator('#breakdown .line')).toHaveCount(2)
  await expect(page.locator('.metrics')).toContainText('Rp20.000.000')
  await page.goto(sampleUrl)
  await button(page, 'Kirim permintaan').click()
  await expect(page.locator('form [role=alert]')).toBeVisible()
  await expect(page.locator('input:invalid').first()).toBeVisible()
})

async function rani(page: Page) {
  await click(page, 'Mulai demo Rani')
  await button(page, 'Buka formulir').click()
  await expect(page).toHaveURL(new RegExp('utm_campaign=web-desember'))
  const checks = page.getByRole('checkbox')
  await expect(checks.first()).not.toBeChecked()
  await expect(checks.last()).not.toBeChecked()
  await button(page, 'Isi contoh Rani').click()
  await page.screenshot({ path: 'docs/qa/formulir.png', fullPage: true })
  await expect(checks.first()).toBeChecked()
  await expect(checks.last()).not.toBeChecked()
  await button(page, 'Kirim permintaan').click()
  await page.getByRole('link', { name: 'Buka Kotak Masuk' }).click()
  await click(page, 'Isi pesan Rani')
  await click(page, 'Kirim pesan pelanggan')
  await click(page, 'Ambil chat')
  await page.getByLabel('Kontak dan prospek').selectOption({ index: 1 })
  await click(page, 'Tautkan profil')
  await expect(page.locator('.guide')).toContainText('3/13')
  await click(page, 'Analisis pesan')
  await expect(page.getByText('“sekitar 15 juta”')).toBeVisible()
  for (const label of ['layanan', 'anggaran', 'tenggat']) await click(page, 'Terima ' + label)
  await page.getByText('Kualifikasi · Buat peluang').click()
  await page.getByLabel('Status prospek').selectOption('Layak')
  await click(page, 'Simpan kualifikasi')
  await page.getByLabel('Tindakan berikutnya').fill('Konsultasi proyek')
  await click(page, 'Buat peluang')
  await expect(page.locator('.amounts')).toContainText('Rp15.000.000')
  await expect(page.getByLabel('Harga penawaran')).toHaveValue('')
  await page.getByLabel('Harga penawaran').fill('12000000')
  await click(page, 'Simpan harga')
  await page.getByLabel('Pindah tahap').selectOption('Penawaran')
  await click(page, 'Tandai penawaran dikirim')
  await expect(page.locator('.notice')).toContainText('9 Desember 2026')
  await expect(page.locator('.guide')).toContainText('5/13')
  const url = page.url()
  await identity(page, 'market')
  await navigate(page, 'campaign/draft')
  await click(page, 'Isi contoh portofolio Rani')
  await click(page, 'Simpan draf')
  await click(page, 'Ajukan persetujuan')
  await identity(page, 'manager')
  await button(page, 'Kampanye email').click()
  await expect(page).toHaveURL(/#campaign$/)
  await button(page, 'Persetujuan').click()
  await expect(page).toHaveURL(/#campaign\/approval$/)
  const row = page.locator('tr').filter({ hasText: 'Portofolio Rani' })
  await expect(row).toContainText('1 diajukan')
  await page.screenshot({ path: 'docs/qa/persetujuan.png' })
  await row.getByRole('link', { name: 'Tinjau' }).click()
  await expect(page.getByText('Pratinjau · 1 penerima')).toBeVisible()
  await click(page, 'Setujui kampanye')
  await identity(page, 'sales')
  await navigate(page, 'auto')
  await click(page, '1 menit sebelum jadwal')
  await expect(page.locator('.clock')).toContainText('09.59')
  return url
}
for (const path of ['balas', 'diam', 'cabut'])
  test('Rani · ' + path, async ({ page }) => {
    const url = await rani(page)
    if (path !== 'diam') {
      await page.goto(url)
      if (path === 'balas') {
        await page.getByRole('link', { name: 'Percakapan · Rani' }).click()
        await click(page, 'Simulasikan balasan pelanggan')
        await click(page, 'Isi balasan Jumat')
        await click(page, 'Kirim pesan pelanggan')
      } else {
        await page.locator('.person').first().click()
        await click(page, 'Cabut izin Email')
      }
    }
    await navigate(page, 'auto')
    await click(page, '+1 menit')
    await click(page, 'Proses jatuh tempo')
    await page.reload()
    await expect(page.locator('main')).toContainText(
      'Kotak keluar simulasi (' + (path === 'diam' ? 1 : 0) + ')',
    )
    if (path === 'diam') {
      await navigate(page, 'auto/mail')
      await expect(page.getByText(/Halo Rani/)).toHaveCount(1)
    } else if (path === 'cabut') await expect(page.getByText('Izin email dicabut')).toBeVisible()
    else {
      await expect(page.getByText('Pelanggan membalas setelah penawaran')).toBeVisible()
      await page.goto(url)
      const read = page.locator('.taskRow').filter({ hasText: 'Baca balasan pelanggan' })
      await expect(read).toHaveCount(1)
      await read.getByRole('button', { name: 'Selesaikan' }).click()
      await expect(read).toContainText('Selesai')
      await page.getByLabel('Janji pelanggan (WIB)').fill('2026-12-11T10:00')
      await click(page, 'Tetapkan janji')
      await navigate(page, 'agenda')
      await expect(page.locator('section').filter({ hasText: 'Menunggu janji' })).toContainText(
        'Rani',
      )
      await navigate(page, 'auto')
      await click(page, 'Ke jadwal berikutnya')
      await expect(page.locator('.clock')).toHaveAttribute('aria-label', /11 Desember 2026/)
      await page.goto(url)
      await page.getByLabel('Pindah tahap').selectOption('Negosiasi')
      await expect(page.getByLabel('Pindah tahap')).toHaveValue('Negosiasi')
      await page.locator('summary').filter({ hasText: 'Tutup peluang' }).click()
      await page.getByLabel('Nilai akhir (Rp)').fill('12000000')
      await click(page, 'Menang')
      await expect(page.locator('.amounts')).toContainText('Rp15.000.000')
      await navigate(page, 'home/report')
      await page.getByLabel('Kampanye akuisisi').selectOption('web-desember')
      await expect(page.locator('.metrics')).toContainText('Rp12.000.000')
      await page.locator('.metrics button').last().click()
      await expect(page.locator('#breakdown .line')).toHaveCount(1)
      await page.locator('#breakdown a').click()
      await expect(page.getByText('Formulir · instagram / web-desember')).toBeVisible()
    }
  })

test('Ponsel · antrean, klaim, tampilan pelanggan dan hak akses', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await navigate(page, 'inbox')
  await page.locator('.chatItem').first().click()
  await click(page, 'Ambil chat')
  await click(page, 'Catatan')
  await page.getByLabel('Catatan internal').fill('Hanya untuk tim')
  await click(page, 'Tambah catatan')
  await expect(page.locator('.bubbles')).toContainText('Hanya untuk tim')
  await click(page, 'Simulasikan balasan pelanggan')
  await page.getByText('Tampilan pelanggan').click()
  await expect(page.locator('details').filter({ hasText: 'Tampilan pelanggan' })).not.toContainText(
    'Hanya untuk tim',
  )
  await button(page, 'Tutup dialog').click()
  await page.getByRole('link', { name: 'Panel profil' }).click()
  await expect(page.getByRole('heading', { name: 'Profil pelanggan' })).toBeVisible()
  await page.screenshot({ path: 'docs/qa/profil-chat.png' })
  await page.getByRole('link', { name: 'Kembali ke chat' }).click()
  await expect(page.locator('.bubbles').getByText('Hanya untuk tim')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390)
  await navigate(page, 'campaign')
  await expect(page.locator('main')).toContainText('Pilih Marketing')
  await navigate(page, 'auto/mail')
  await expect(page.getByText('Belum ada email simulasi.')).toBeVisible()
  await identity(page, 'tester')
  await expect(page.locator('main')).toContainText('Agenda kosong')
  await expect(page.locator('.metrics')).toContainText('—')
})

test('Ringkasan · grafik, sumber, periode, pencarian dan status pemuatan', async ({ page }) => {
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route(
    '**/api',
    async (route) => {
      await gate
      await route.fallback()
    },
    { times: 1 },
  )
  await page.reload({ waitUntil: 'domcontentloaded' })
  try {
    const status = page.getByText('Memuat ruang kerja…')
    await expect(status).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    for (const [width, height] of [
      [390, 844],
      [768, 1024],
      [1440, 900],
    ]) {
      await page.setViewportSize({ width, height })
      const logo = (await page.locator('main .logo').boundingBox())!
      const message = (await status.boundingBox())!
      for (const box of [logo, message]) {
        expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(1)
      }
      expect(message.y).toBeGreaterThanOrEqual(logo.y + logo.height)
      const bottomSpace = height - message.y - message.height
      expect(Math.abs(logo.y - bottomSpace)).toBeLessThan(1)
      const filename = width === 1440 ? 'memuat' : 'memuat-' + width
      await page.screenshot({ path: 'docs/qa/' + filename + '.png' })
    }
  } finally {
    release()
  }
  const numbers = page.locator('.stat .big')
  await expect(numbers).toHaveText(['128', '36', '64%', 'Rp186 jt'])
  await page.locator('.stat').last().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.locator('tbody tr')).toHaveCount(16)
  await page.keyboard.press('Escape')
  await page.locator('.plot .hit').last().click()
  await expect(dialog.locator('.line')).toHaveCount(
    Number(
      (await page.locator('.plot .hit').last().getAttribute('aria-label'))?.match(
        /(\d+) prospek/,
      )?.[1],
    ),
  )
  await page.keyboard.press('Escape')
  await button(page, 'Rincian').click()
  await dialog.getByRole('button', { name: 'Instagram' }).click()
  await expect(dialog.locator('.line').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await button(page, '7 hari terakhir').click()
  await button(page, '15 hari terakhir').click()
  await expect(page.locator('.plot .hit')).toHaveCount(15)
  await expect(numbers.first()).not.toHaveText('128')
  await page.keyboard.press('Control+k')
  await page.getByLabel('Pencarian global').fill('Loka Studio')
  await page.getByLabel('Pencarian global').press('Enter')
  await expect(page.getByRole('heading', { name: 'Profil pelanggan' })).toBeVisible()
  await expect(page.locator('main')).toContainText('Loka Studio')
})

test('Pipeline · seret dan menu pindah tahap tanpa mengirim penawaran', async ({ page }) => {
  await navigate(page, 'board')
  const from = page.locator('[data-stage="Penjajakan"]')
  const to = page.locator('[data-stage="Penawaran"]')
  const card = from.locator('article[draggable=true]').first()
  await expect(card).toBeVisible()
  const label = (await card.locator('button').getAttribute('aria-label'))!
  const moved = to.getByRole('button', { name: label, exact: true })
  await card.dragTo(to.locator('.between').first())
  await expect(moved).toBeVisible()
  await page.reload()
  await moved.click()
  await click(page, 'Penjajakan')
  await expect(from.getByRole('button', { name: label, exact: true })).toBeVisible()
  await navigate(page, 'auto')
  await expect(page.locator('main')).toContainText('Keputusan otomasi (0)')
  await expect(page.locator('main')).toContainText('Kotak keluar simulasi (0)')
})

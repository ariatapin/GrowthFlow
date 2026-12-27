export const facts = ['service', 'budget', 'deadline'] as const
export const labels = { service: 'Layanan', budget: 'Anggaran', deadline: 'Tenggat' }
const patterns = {
  service:
    /\b(?:katalog web|toko online|website|landing page|aplikasi web|audit seo|seo|iklan digital|media sosial|branding)\b/gi,
  budget:
    /(?:sekitar\s+|kurang lebih\s+|maksimal\s+)?(?:rp\s*\d[\d.]*|\d+(?:,\d+)?\s*(?:juta|jt|juta rupiah)|\d+\s*(?:-|–|sampai)\s*\d+\s*juta)(?:\s*(?:-|–|sampai)\s*(?:rp\s*)?[\d.]+(?:\s*juta)?)?/gi,
  deadline:
    /(?:sebelum\s+|paling lambat\s+|pada\s+)?\d{1,2}\s+(?:januari|februari|maret|april|mei|juni|juli|agustus|september|oktober|november|desember)\s+\d{4}/gi,
}
export function amount(s: string) {
  const nums = s.replaceAll('.', '').match(/\d+(?:,\d+)?/g)
  if (nums?.length !== 1) return null
  return Math.round(Number(nums[0].replace(',', '.')) * (/juta|jt/i.test(s) ? 1000000 : 1))
}
export function analyze(messages: { id: string; body: string }[]) {
  return facts.map((field) => {
    const matches = messages.flatMap((m) =>
      Array.from(m.body.matchAll(patterns[field]), (r) => ({ quote: r[0], messageId: m.id })),
    )
    const conflict = new Set(matches.map((m) => m.quote.toLowerCase())).size > 1
    const item = matches.at(-1)
    return {
      field,
      quote: item?.quote || '',
      messageId: item?.messageId || null,
      value: conflict ? '' : item?.quote || '',
      decision: conflict ? 'Bukti bertentangan' : item ? 'Usulan' : 'Belum ada bukti',
    }
  })
}

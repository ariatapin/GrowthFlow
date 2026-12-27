import type { Prisma } from '@prisma/client'
import type { Tx } from './db'
import { initialTime, phoneKey, plus, stages } from '../lib/shared'

// A separate acquisition cohort gives the period selector two weeks of traceable records.
// It never participates in the isolated acceptance campaigns or creates outgoing mail.
export async function seedHistory(tx: Tx) {
  const workspaceId = 'utama',
    ownerId = 'sales'
  const companies: Prisma.CompanyCreateManyInput[] = []
  const contacts: Prisma.ContactCreateManyInput[] = []
  const leads: Prisma.LeadCreateManyInput[] = []
  const deals: Prisma.DealCreateManyInput[] = []
  const transitions: Prisma.StageCreateManyInput[] = []
  const events: Prisma.EventCreateManyInput[] = []
  const names = [
    'Dinda',
    'Reza',
    'Siti',
    'Fajar',
    'Budi',
    'Maya',
    'Kevin',
    'Aulia',
    'Indah',
    'Rizki',
    'Lia',
    'Dimas',
    'Arum',
    'Nabila',
    'Raka',
    'Devi',
  ]
  const last = [
    'Maharani',
    'Aditya',
    'Aisyah',
    'Nugroho',
    'Santoso',
    'Kusuma',
    'Hadi',
    'Rahma',
    'Kirana',
    'Pertiwi',
    'Prasetyo',
    'Utama',
    'Cahyani',
    'Halim',
    'Sutanto',
    'Wibawa',
  ]
  const brands = [
    'Loka Studio',
    'Natura Labs',
    'Surya Karya',
    'Awan Teknologi',
    'Citra Pangan',
    'Kinara Media',
    'Vita Prima',
    'Biru Kreasi',
    'Lentera Studio',
    'Daya Studio',
    'Senja Media',
    'Merah Studio',
  ]
  const services = [
    'Website perusahaan',
    'Digital marketing',
    'Katalog web',
    'Toko online',
    'Website perusahaan',
    'SEO',
  ]
  const volume = [6, 9, 7, 10, 8, 13, 11, 8, 17, 13, 22, 16, 23, 28]
  const conversions = [1, 2, 1, 3, 2, 2, 1, 4, 8, 6, 6, 3, 7, 12]
  let recentDeal = 0
  for (let i = 0; i < volume.length; i++) {
    for (let j = 0; j < volume[i]; j++) {
      const n = contacts.length,
        key = 'history-' + n,
        contactId = 'contact-' + key,
        leadId = 'lead-' + key,
        dealId = 'deal-' + key
      const recent = i >= 7
      const index = i === 13 && j < 12 ? j : n + 12
      const org =
        brands[index] ||
        [
          'Kreasi',
          'Nusa',
          'Duta',
          'Alam',
          'Tunas',
          'Rona',
          'Pijar',
          'Bayu',
          'Pilar',
          'Sari',
          'Biru',
          'Mega',
          'Cipta',
          'Alur',
          'Karya',
          'Angkasa',
        ][n % 16] +
          ' ' +
          [
            'Mandiri',
            'Kencana',
            'Solusi',
            'Indah',
            'Lestari',
            'Nusantara',
            'Digital',
            'Makmur',
            'Sejahtera',
            'Jaya',
            'Abadi',
            'Sentosa',
          ][Math.floor(n / 16)]
      const name = names[n % 16] + ' ' + last[(Math.floor(n / 16) + n) % 16]
      const leadName = index < 12 ? names[index] + ' ' + last[index] : name
      const service = services[index % services.length],
        channel = (n * 39) % 127
      const source =
        channel < 52
          ? 'instagram'
          : channel < 87
            ? 'Google Ads'
            : channel < 112
              ? 'Organik'
              : 'Referensi'
      const campaign = recent ? 'katalog-nusantara' : 'studio-november'
      const created = plus(initialTime, -1440 * (13 - i) - 100 - j)
      const email = 'proyek' + n + '@example.com',
        phone = '08000001' + String(n).padStart(4, '0')
      companies.push({
        id: key,
        name: org,
        workspaceId,
        sector: ['Teknologi', 'Kreatif', 'Perdagangan'][index % 3],
      })
      contacts.push({
        workspaceId,
        id: contactId,
        companyId: key,
        name: leadName,
        phone,
        phoneKey: phoneKey(phone),
        email,
        emailKey: email,
        source,
        campaign,
        lastAt: created,
      })
      const need = service + ' untuk peluncuran produk ' + org
      const qualified = j < conversions[i]
      leads.push({
        id: leadId,
        key,
        workspaceId,
        contactId,
        ownerId,
        need,
        service,
        created,
        source,
        campaign,
        status: qualified ? 'Layak' : 'Baru',
        original: JSON.stringify({ name: leadName, company: org, service, need, source, campaign }),
      })
      events.push({
        id: 'event-' + key,
        workspaceId,
        contactId,
        kind: 'Formulir',
        ref: leadId,
        at: created,
        seq: 0,
        body: service + ' · ' + source + ' · ' + campaign,
      })
      if (!qualified) continue
      const order = recent ? recentDeal++ : deals.length
      const finished = !recent || order < 21
      const won = order % 3 !== 2
      const stage = finished ? (won ? 'Menang' : 'Kalah') : stages[[2, 1, 0, 1, 2, 0][index % 6]]
      const price = ([18, 12.5, 9, 24, 14, 8][index] || 7 + (n % 13)) * 1e6
      const since = plus(created, 75)
      deals.push({
        id: dealId,
        workspaceId,
        ownerId,
        leadId,
        title: service + ' · ' + org,
        since,
        stage,
        price,
        closed: finished ? since : null,
        loss: finished && !won ? 'Jadwal tidak sesuai' : null,
        final: finished && won ? (order === 0 ? 10 : 12) * 1e6 : null,
      })
      if (stage !== 'Penjajakan')
        transitions.push({
          id: 'start-' + key,
          workspaceId,
          dealId,
          at: plus(created, 20),
          stage: 'Penjajakan',
          seq: -1,
        })
      transitions.push({ id: 'current-' + key, workspaceId, dealId, at: since, stage, seq: 0 })
      events.push({
        id: 'deal-' + key,
        workspaceId,
        contactId,
        kind: 'Peluang',
        ref: dealId,
        at: since,
        seq: 0,
        body: 'Tahap · ' + stage,
      })
    }
  }
  await tx.company.createMany({ data: companies })
  await tx.contact.createMany({ data: contacts })
  await tx.lead.createMany({ data: leads })
  await tx.deal.createMany({ data: deals })
  await tx.stage.createMany({ data: transitions })
  await tx.event.createMany({ data: events })
  await seedConversations(tx)
}

export async function seedConversations(tx: Tx) {
  const workspaceId = 'utama'
  // Match the two most recent sample projects without relying on display names.
  const rows = await tx.lead.findMany({
    where: { workspaceId, campaign: 'katalog-nusantara', key: { startsWith: 'history-' } },
    include: { contact: true },
    orderBy: { created: 'desc' },
    take: 2,
  })
  for (const [i, lead] of rows.entries()) {
    const chatId = 'chat-' + lead.key,
      contactId = lead.contactId
    const updated = plus(initialTime, i === 0 ? -4 : -16)
    const texts =
      i === 0
        ? [
            'Halo, saya Dinda dari Loka Studio. Saya ingin membahas website perusahaan.',
            'Halo, Kak Dinda. Tentu, apa yang bisa kami bantu?',
            'Siang, apakah proposalnya sudah bisa kami tinjau?',
          ]
        : ['Bisa kita jadwalkan pertemuan besok?']
    await tx.chat.create({
      data: {
        id: chatId,
        workspaceId,
        contactId,
        leadId: lead.id,
        name: lead.contact.name,
        updated,
      },
    })
    for (const [index, body] of texts.entries()) {
      const id = chatId + '-' + index,
        at = plus(updated, -30 * (texts.length - 1 - index)),
        seq = index - texts.length + 1,
        reply = index === 1
      await tx.message.create({
        data: {
          id,
          workspaceId,
          chatId,
          at,
          seq,
          body,
          kind: reply ? 'Balasan' : 'Masuk',
          authorId: reply ? 'sales' : null,
          external: reply ? null : id,
        },
      })
      await tx.event.create({
        data: {
          id,
          workspaceId,
          contactId,
          ref: id,
          at,
          seq: 0,
          kind: 'Pesan',
          actorId: reply ? 'sales' : null,
          body,
        },
      })
    }
    await tx.contact.update({ where: { id: contactId }, data: { lastAt: updated } })
  }
}

import { seedHistory, seedConversations } from './history'
import { type Tx, check, marker } from './db'
import { initialTime as now, plus, phoneKey, stages } from '../lib/shared'

export async function seed(tx: Tx, reset = false) {
  const flag = await tx.$queryRaw<{ identity: string }[]>`SELECT identity FROM GrowthFlowLocal`
  check(flag.length === 1 && flag[0].identity === marker, 'Basis data tidak dikenal.')
  if (await tx.workspace.count()) {
    if (!reset) {
      // Only extend the untouched v1 fixture. Existing workspaces with user activity are left alone.
      const main = await tx.workspace.findUnique({ where: { id: 'utama' } })
      if (main?.revision === 0 && main.now === now) {
        const total = await tx.lead.count({ where: { workspaceId: 'utama' } })
        const samples = await tx.lead.count({
          where: { workspaceId: 'utama', key: { startsWith: 'seed' } },
        })
        if (samples === 20 && total === 20) await seedHistory(tx)
        if (
          samples === 20 &&
          total === 211 &&
          (await tx.chat.count({ where: { workspaceId: 'utama' } })) === 4 &&
          (await tx.lead.count({
            where: { workspaceId: 'utama', key: { startsWith: 'history-' } },
          })) === 191
        )
          await seedConversations(tx)
      }
      return
    }
    check(
      (await tx.workspace.count({ where: { id: { notIn: ['utama', 'kedua'] } } })) === 0,
      'Ada ruang di luar demo.',
    )
    await tx.workspace.deleteMany({ where: { id: { in: ['utama', 'kedua'] } } })
  }
  await tx.workspace.createMany({
    data: [
      { id: 'utama', name: 'Studio Akar', now },
      { id: 'kedua', name: 'Studio Sela', now },
    ],
  })
  const workspaceId = 'utama'
  for (const [id, name, role] of [
    ['admin', 'Dina Arum', 'Admin'],
    ['sales', 'Nara Putri', 'Sales'],
    ['other', 'Reza Adi', 'Sales'],
    ['market', 'Sari Ayu', 'Marketing'],
    ['manager', 'Adi Bima', 'Manajer'],
    ['tester', 'Dita Uji', 'Sales'],
  ]) {
    await tx.member.create({
      data: { id, name, role, workspaceId: id === 'tester' ? 'kedua' : workspaceId },
    })
  }
  const names = [
    'Alya Wijaya',
    'Bima Putra',
    'Mira Sari',
    'Dewi Laras',
    'Kevin Adi',
    'Gita Ratih',
    'Laras Pertiwi',
    'Dani Halim',
    'Maya Ningrum',
    'Bayu Surya',
    'Nisa Hasan',
    'Fajar Hadi',
    'Rosa Intan',
    'Hana Kirana',
    'Dika Budi',
    'Tio Surya',
    'Ardi Rizal',
    'Lia Sastra',
    'Beni Raka',
    'Sinta Dara',
  ]
  const companies = [
    'Kopi Nusa',
    'Kriya Kayu',
    'Teras Rasa',
    'Rumah Kain',
    'Bumi Karya',
    'Sora Media',
    'Nala Pangan',
    'Ruang Hijau',
    'Solusi Biru',
    'Batik Pagi',
    'Madu Raya',
    'Pusat Senja',
    'Sejuk Rupa',
    'Lentera Jaya',
    'Taman Padi',
    'Aruna',
    'Kedai Bunga',
    'Klinik Asa',
    'Toko Tepi',
    'Dapur Kita',
  ]
  await tx.contact.create({
    data: {
      workspaceId: 'kedua',
      name: names[0],
      id: 'isolated',
      source: 'Referensi',
      campaign: 'sela',
      email: 'sela@example.com',
      emailKey: 'sela@example.com',
      phone: '',
      phoneKey: '',
    },
  })
  for (const [i, name] of names.entries()) {
    const companyId = 'co' + i,
      contactId = 'c' + i,
      leadId = 'l' + i,
      dealId = 'd' + i,
      ownerId = i % 4 === 3 ? 'other' : 'sales'
    const source = ['instagram', 'Referensi', 'Google', 'Web', 'Tidak diketahui'][i % 5],
      campaign = i < 6 ? 'uji-konversi' : i < 16 ? 'uji-segmen' : 'organik'
    const email = 'klien' + i + '@example.com',
      phone = '0800000000' + String(i).padStart(2, '0')
    const created = plus(now, -1440 * (i + 6)),
      since = plus(now, -1440 * (1 + (i % 4))),
      service =
        i >= 6 && i < 16 ? 'Audit SEO' : ['Website', 'Identitas visual', 'Katalog web'][i % 3]
    const stage =
      i < 2 || i === 15
        ? 'Menang'
        : i < 5
          ? 'Kalah'
          : i >= 6 && i < 16
            ? 'Penawaran'
            : stages[(i + 1) % 3]
    const closed = ['Menang', 'Kalah'].includes(stage) ? since : null
    await tx.company.create({
      data: {
        id: companyId,
        workspaceId,
        name: companies[i],
        sector: ['Ritel', 'Kreatif', 'Kuliner'][i % 3],
      },
    })
    await tx.contact.create({
      data: {
        workspaceId,
        id: contactId,
        name,
        companyId,
        email,
        emailKey: email,
        phone,
        phoneKey: phoneKey(phone),
        source,
        campaign,
        lastAt: created,
      },
    })
    const need = service + ' untuk promosi produk ' + companies[i]
    await tx.lead.create({
      data: {
        workspaceId,
        id: leadId,
        contactId,
        ownerId,
        key: 'seed' + i,
        service,
        source,
        campaign,
        need,
        created,
        status: i === 19 ? 'Sedang dinilai' : 'Layak',
        original: JSON.stringify({ name, company: companies[i], service, need, source, campaign }),
      },
    })
    await tx.event.create({
      data: {
        id: 'event' + i,
        workspaceId,
        contactId,
        kind: 'Formulir',
        body: need,
        at: created,
        seq: 0,
        ref: leadId,
      },
    })
    if (i !== 6 && i !== 7)
      await tx.consent.create({
        data: {
          id: 'consent' + i,
          workspaceId,
          contactId,
          channel: 'Email',
          granted: true,
          at: created,
          seq: 0,
          source: 'Formulir',
        },
      })
    if (i >= 16) {
      const chatId = 'chat' + i
      await tx.chat.create({
        data: {
          workspaceId,
          id: chatId,
          name,
          contactId,
          leadId,
          agentId: i === 19 ? null : ownerId,
          status: i === 19 ? 'Baru' : i === 18 ? 'Selesai' : 'Ditangani',
          updated: created,
        },
      })
      await tx.message.create({
        data: {
          id: 'msg' + i,
          workspaceId,
          chatId,
          body: 'Kami butuh ' + need + '. Bisa diskusi minggu ini?',
          kind: 'Masuk',
          at: created,
          seq: 0,
          external: 'sample' + i,
        },
      })
      await tx.event.create({
        data: {
          id: 'chatEvent' + i,
          workspaceId,
          contactId,
          kind: 'Pesan',
          body: need,
          at: created,
          seq: 0,
          ref: 'msg' + i,
        },
      })
    }
    if (i === 19) continue
    await tx.deal.create({
      data: {
        id: dealId,
        workspaceId,
        leadId,
        ownerId,
        title: service + ' · ' + companies[i],
        stage,
        since,
        closed,
        price: stage === 'Penjajakan' ? null : (i + 4) * 1000000,
        final: stage === 'Menang' ? ([8000000, 12000000][i] ?? 9500000) : null,
        loss: stage === 'Kalah' ? 'Prioritas berubah' : null,
        promise: i === 18 ? plus(now, 2880) : null,
      },
    })
    await tx.stage.create({
      data: { workspaceId, id: 'stage' + i, dealId, stage, at: since, seq: 0 },
    })
    if (!closed && [5, 8, 9, 16, 17, 18].includes(i))
      await tx.task.create({
        data: {
          workspaceId,
          id: 'task' + i,
          dealId,
          ownerId,
          title:
            i === 5
              ? 'Konfirmasi kebutuhan'
              : i === 16
                ? 'Kirim contoh desain'
                : i === 18
                  ? 'Konsultasi proyek'
                  : 'Tinjau penawaran',
          kind: 'Kontak',
          due: plus(
            now,
            i === 5 ? -60 : i === 16 ? 30 : i === 17 ? 210 : i === 18 ? 2880 : i === 8 ? 90 : 1440,
          ),
        },
      })
  }
  await seedHistory(tx)
  for (const [id, name, campaign] of [
    ['sample', 'Audit SEO · 10 kontak', 'uji-segmen'],
    ['rani', 'Portofolio Rani', 'web-desember'],
  ]) {
    await tx.segment.create({
      data: {
        id,
        workspaceId,
        name,
        campaign,
        channel: 'Email',
        stage: '',
        service: '',
        source: '',
      },
    })
  }
}

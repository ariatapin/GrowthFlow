import { db } from '../server/db'
import { migrate } from './migrate'
import { seed } from '../server/seed'
async function setup() {
  migrate(process.argv[2] !== 'demo:reset')
  await db.$transaction((tx) => seed(tx, process.argv[2] === 'demo:reset'))
  console.log(
    'GrowthFlow siap. Ruang:',
    await db.workspace.count(),
    'Kontak:',
    await db.contact.count(),
    'Peluang:',
    await db.deal.count(),
  )
}
setup().finally(() => db.$disconnect())

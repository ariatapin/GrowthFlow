import { useState } from 'react'
import { CalendarDays, Check, ChevronDown } from 'lucide-react'
import { Dialog } from './core'
import { money } from '../lib/shared'
export const abbreviated = (n: number) =>
  n < 1e6
    ? money(n)
    : 'Rp' + (n / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' jt'

export function Period({ span, set }: { span: number; set: (n: number) => void }) {
  const [opened, toggle] = useState(false)
  return (
    <>
      <button className="btn" onClick={() => toggle(true)}>
        <CalendarDays size={18} />
        {span} hari terakhir
        <ChevronDown size={15} />
      </button>
      {opened && (
        <Dialog title="Rentang data simulasi" close={() => toggle(false)}>
          {[7, 15].map((n) => (
            <button
              className="btn"
              key={n}
              onClick={() => {
                set(n)
                toggle(false)
              }}
            >
              {n === span ? <Check size={18} /> : <CalendarDays size={18} />}
              {n} hari terakhir
            </button>
          ))}
          <small>
            Periode berakhir pada tanggal virtual hari ini. Peluang aktif selalu menunjukkan posisi
            saat ini.
          </small>
        </Dialog>
      )}
    </>
  )
}

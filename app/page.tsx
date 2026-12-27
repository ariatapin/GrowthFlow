'use client'
import { useCallback, useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Logo, Context, post, type Run, Title } from '../ui/core'
import { Directory, Settings } from '../ui/people'
import { Navigation } from '../ui/navigation'
import type { Data } from '../server/state'
import { Dashboard } from '../ui/dashboard'
import { Guide, syncGuide } from '../ui/guide'
import { Automation } from '../ui/automation'
import { InboxView } from '../ui/inbox'
import { Board, Agenda } from '../ui/sales'
import { Marketing } from '../ui/marketing'
import { Profile, Leads } from '../ui/leads'

const go = (s: string) => {
  location.hash = s
}
export default function Page() {
  const [d, save] = useState<Data>(),
    [route, routeTo] = useState('home'),
    [busy, setBusy] = useState(false),
    [error, warn] = useState(''),
    [fields, errors] = useState({}),
    [toast, notify] = useState('')
  const load = useCallback(async (p: Record<string, unknown>, next?: Parameters<Run>[1]) => {
    setBusy(true)
    warn('')
    errors({})
    notify('')
    try {
      const res = await post(p)
      if (res.error) {
        warn(res.error)
        errors(res.fields || {})
        return
      }
      save(res.data)
      syncGuide(p, res.data)
      if (p.action !== 'load') {
        notify(p.action === 'switch' ? 'Identitas demo diperbarui' : 'Perubahan tersimpan')
        if (typeof next === 'function') next(res.result)
        else if (next) go(next)
      }
    } catch {
      warn('Koneksi ke server lokal terputus. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }, [])
  useEffect(() => {
    function routeChange() {
      routeTo(location.hash.slice(1) || 'home')
      errors({})
      warn('')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', routeChange)
    let current = true
    queueMicrotask(() => {
      if (current) {
        routeChange()
        void load({ action: 'load' })
      }
    })
    return () => {
      current = false
      window.removeEventListener('hashchange', routeChange)
    }
  }, [load])
  useEffect(() => {
    if (toast) {
      const timeout = setTimeout(() => notify(''), 2400)
      return () => clearTimeout(timeout)
    }
  }, [toast])
  const run: Run = (p, next) => load({ ...p, revision: d?.workspace.revision }, next)
  const [page, part = '', id = ''] = route.split('/')
  const failure = error && (
    <div className="failure" role="alert">
      {error} <button onClick={() => location.reload()}>Muat ulang</button>
      <button aria-label="Tutup peringatan" onClick={() => warn('')}>
        <X size={16} />
      </button>
    </div>
  )
  if (!d)
    return (
      <main className="publicPage workspaceLoading">
        <h1>
          <Logo />
        </h1>
        {failure || <p role="status">Memuat ruang kerja…</p>}
      </main>
    )
  const screen = () => {
    switch (page) {
      case 'board':
        return <Board id={part} />
      case 'agenda':
        return <Agenda />
      case 'campaign':
        return <Marketing part={part} id={id} />
      case 'inbox':
        return <InboxView id={part} focus={id} />
      case 'profile':
        return (
          <>
            <Title>Profil pelanggan</Title>
            <Profile id={part} />
          </>
        )
      case 'leads':
        return <Leads id={part} />
      case 'contacts':
        return <Directory part={part} id={id} />
      case 'settings':
        return (
          <>
            <Title>Pengaturan demo</Title>
            <Settings />
          </>
        )
      case 'auto':
        return <Automation tab={part} />
      default:
        return <Dashboard full={part === 'report'} />
    }
  }
  return (
    <Context.Provider value={{ d, run, busy, go, fields, error }}>
      <Navigation page={page}>
        <main key={route + d.me.id} aria-busy={busy} className="page">
          {page !== 'home' && <Guide home={false} route={route} />}
          {screen()}
        </main>
      </Navigation>
      {(busy || toast) && (
        <div id="snack" role="status" className="toast">
          {busy ? 'Memproses…' : toast}
        </div>
      )}
      {failure}
    </Context.Provider>
  )
}

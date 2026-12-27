import './base.css'
import './preview.css'
import './globals.css'
export const metadata = { title: 'GrowthFlow · CRM demo', description: 'Ruang kerja agensi lokal' }
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  )
}

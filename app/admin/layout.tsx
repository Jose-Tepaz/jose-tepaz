import type { Metadata } from 'next'
import './admin.css'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Panel — José Tepáz', robots: { index: false, follow: false } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <main className="ad">{children}</main>
}

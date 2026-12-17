import SiteNav from '@/components/recursos/SiteNav'
import './recursos.css'

export default function RecursosLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="rc">
      <SiteNav />
      <main className="rc-main">{children}</main>
    </div>
  )
}

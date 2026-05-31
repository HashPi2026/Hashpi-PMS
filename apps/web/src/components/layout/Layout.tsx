import { useSelector } from 'react-redux'
import { RootState } from '../../store'
import Sidebar from './Sidebar'
import Header from './Header'
import { clsx } from 'clsx'

interface LayoutProps { children: React.ReactNode }

export default function Layout({ children }: LayoutProps) {
  const collapsed = useSelector((s: RootState) => s.ui.sidebarCollapsed)

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <Sidebar />
      <Header />
      <main
        className={clsx(
          'min-h-screen pt-16 transition-all duration-300',
          collapsed ? 'pl-16' : 'pl-[260px]'
        )}
      >
        <div className="p-6 animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  )
}

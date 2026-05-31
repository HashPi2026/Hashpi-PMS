import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../../store'
import { toggleSidebar } from '../../store/slices/uiSlice'
import { markAllRead } from '../../store/slices/uiSlice'
import { Bell, Menu, Search, Clock, Zap } from 'lucide-react'
import { useState } from 'react'
import { clsx } from 'clsx'
import { format } from 'date-fns'

export default function Header() {
  const dispatch = useDispatch()
  const { currentProperty } = useSelector((s: RootState) => s.property)
  const { notifications } = useSelector((s: RootState) => s.ui)
  const [showNotif, setShowNotif] = useState(false)
  const unread = notifications.filter(n => !n.read).length

  const now = new Date()

  return (
    <header className="fixed top-0 right-0 left-0 h-16 bg-[#0d1117]/80 backdrop-blur-sm border-b border-[#21262d] z-30 flex items-center px-4 gap-4"
      style={{ paddingLeft: `calc(${useSelector((s: RootState) => s.ui.sidebarCollapsed) ? '64px' : '260px'} + 1rem)` }}>

      <button onClick={() => dispatch(toggleSidebar())} className="btn-icon">
        <Menu className="w-4 h-4" />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-md relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search reservations, guests, rooms..."
          className="w-full bg-[#161b22] border border-[#30363d] rounded-lg pl-9 pr-4 py-2 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-colors"
        />
        <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-slate-600 bg-[#21262d] px-1.5 py-0.5 rounded">⌘K</kbd>
      </div>

      <div className="flex-1" />

      {/* Date & Time */}
      <div className="hidden lg:flex items-center gap-2 px-3 py-2 bg-[#161b22] border border-[#30363d] rounded-lg">
        <Clock className="w-3.5 h-3.5 text-slate-500" />
        <span className="text-xs text-slate-400 font-mono">{format(now, 'EEE, dd MMM yyyy HH:mm')}</span>
      </div>

      {/* Property Info */}
      <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#161b22] border border-[#30363d]">
        <div className={clsx(
          'w-2 h-2 rounded-full',
          currentProperty?.pricingModel === 'STATIC' ? 'bg-emerald-400' : 'bg-purple-400'
        )} />
        <span className="text-xs font-medium text-slate-300">{currentProperty?.code}</span>
        <span className="text-[10px] text-slate-500">{currentProperty?.currency}</span>
        {currentProperty?.pricingModel === 'DYNAMIC' && (
          <span className="flex items-center gap-1 text-[10px] text-purple-400">
            <Zap className="w-2.5 h-2.5" />Dynamic
          </span>
        )}
      </div>

      {/* Notifications */}
      <div className="relative">
        <button onClick={() => setShowNotif(!showNotif)} className="btn-icon relative">
          <Bell className="w-4 h-4" />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[9px] font-bold flex items-center justify-center text-white animate-pulse">
              {unread}
            </span>
          )}
        </button>
        {showNotif && (
          <div className="absolute right-0 top-12 w-80 pms-card rounded-xl overflow-hidden animate-slide-up z-50">
            <div className="flex items-center justify-between px-4 py-3 border-b border-[#30363d]">
              <span className="text-sm font-semibold text-white">Notifications</span>
              <button onClick={() => dispatch(markAllRead())} className="text-xs text-brand-400 hover:text-brand-300">Mark all read</button>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.map(n => (
                <div key={n.id} className={clsx('px-4 py-3 border-b border-[#30363d]/50 hover:bg-white/5', !n.read && 'bg-brand-600/5')}>
                  <div className="flex items-start gap-2">
                    <div className={clsx('w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0',
                      n.type === 'info' && 'bg-blue-400',
                      n.type === 'success' && 'bg-emerald-400',
                      n.type === 'warning' && 'bg-yellow-400',
                      n.type === 'error' && 'bg-red-400',
                    )} />
                    <div>
                      <div className="text-xs font-semibold text-white">{n.title}</div>
                      <div className="text-xs text-slate-400 mt-0.5">{n.message}</div>
                    </div>
                    {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-brand-400 ml-auto flex-shrink-0 mt-1.5" />}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}

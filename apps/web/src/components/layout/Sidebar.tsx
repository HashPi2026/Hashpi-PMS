import { Link, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { RootState } from '../../store'
import { switchProperty } from '../../store/slices/propertySlice'
import {
  LayoutDashboard, CalendarDays, BedDouble, Users, Sparkles,
  Receipt, DollarSign, BarChart3, Globe2, ShoppingCart,
  Package, UserCog, Settings, ChevronDown, Building2,
  Wifi, LogOut, Tag, CreditCard, ChevronRight
} from 'lucide-react'
import { useState } from 'react'
import { logout } from '../../store/slices/authSlice'
import { clsx } from 'clsx'

const navItems = [
  { section: 'FRONT OFFICE' },
  { path: '/', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/reservations', label: 'Reservations', icon: CalendarDays },
  { path: '/room-rack', label: 'Room Rack', icon: BedDouble },
  { path: '/guests', label: 'Guest CRM', icon: Users },
  { section: 'OPERATIONS' },
  { path: '/housekeeping', label: 'Housekeeping', icon: Sparkles },
  { path: '/billing', label: 'Billing & Folio', icon: Receipt },
  { path: '/pos', label: 'POS Integration', icon: ShoppingCart },
  { section: 'REVENUE' },
  { path: '/rate-plans', label: 'Rate Plans', icon: Tag },
  { path: '/channel-manager', label: 'Channel Manager', icon: Wifi },
  { path: '/reports', label: 'Reports', icon: BarChart3 },
  { section: 'ADMIN' },
  { path: '/inventory', label: 'Inventory', icon: Package },
  { path: '/hr', label: 'HR Module', icon: UserCog },
  { path: '/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const location = useLocation()
  const dispatch = useDispatch()
  const { currentProperty, properties } = useSelector((s: RootState) => s.property)
  const { user } = useSelector((s: RootState) => s.auth)
  const collapsed = useSelector((s: RootState) => s.ui.sidebarCollapsed)
  const [showPropertyMenu, setShowPropertyMenu] = useState(false)

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  return (
    <aside className={clsx(
      'fixed left-0 top-0 h-full bg-[#0d1117] border-r border-[#21262d] flex flex-col z-40 transition-all duration-300',
      collapsed ? 'w-16' : 'w-[260px]'
    )}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-[#21262d]">
        <div className="w-9 h-9 rounded-xl bg-gradient-brand flex items-center justify-center flex-shrink-0 glow-pulse">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-sm font-bold text-white truncate">HashPI PMS</div>
            <div className="text-[10px] text-slate-500 font-medium">Enterprise Edition</div>
          </div>
        )}
      </div>

      {/* Property Switcher */}
      {!collapsed && (
        <div className="px-3 py-3 border-b border-[#21262d]">
          <button
            onClick={() => setShowPropertyMenu(!showPropertyMenu)}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-[#161b22] border border-[#30363d] hover:border-brand-500/50 transition-all"
          >
            <div className="w-7 h-7 rounded-lg bg-gradient-brand flex items-center justify-center flex-shrink-0">
              <Building2 className="w-3.5 h-3.5 text-white" />
            </div>
            <div className="flex-1 text-left min-w-0">
              <div className="text-xs font-semibold text-white truncate">{currentProperty?.name}</div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={clsx(
                  'text-[9px] font-bold px-1.5 py-0.5 rounded-full',
                  currentProperty?.pricingModel === 'STATIC'
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : 'bg-purple-500/20 text-purple-400'
                )}>
                  {currentProperty?.pricingModel}
                </span>
                <span className="text-[10px] text-slate-500">{currentProperty?.country}</span>
              </div>
            </div>
            <ChevronDown className={clsx('w-3.5 h-3.5 text-slate-400 transition-transform flex-shrink-0', showPropertyMenu && 'rotate-180')} />
          </button>

          {showPropertyMenu && (
            <div className="mt-2 bg-[#161b22] border border-[#30363d] rounded-xl overflow-hidden animate-fade-in">
              {properties.map(p => (
                <button
                  key={p.id}
                  onClick={() => { dispatch(switchProperty(p.id)); setShowPropertyMenu(false) }}
                  className={clsx(
                    'w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-white/5 transition-colors',
                    currentProperty?.id === p.id && 'bg-brand-600/10'
                  )}
                >
                  <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: p.pricingModel === 'STATIC' ? '#10b981' : '#a855f7' }} />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-white truncate">{p.name}</div>
                    <div className="text-[10px] text-slate-500">{p.city}, {p.country}</div>
                  </div>
                  {currentProperty?.id === p.id && <ChevronRight className="w-3 h-3 text-brand-400 ml-auto" />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-2 px-2">
        {navItems.map((item, i) => {
          if ('section' in item) {
            return !collapsed ? (
              <div key={i} className="sidebar-section">{item.section}</div>
            ) : <div key={i} className="my-2 border-t border-[#21262d]" />
          }
          const Icon = item.icon
          const active = isActive(item.path)
          return (
            <Link
              key={item.path}
              to={item.path}
              title={collapsed ? item.label : undefined}
              className={clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 mb-0.5',
                active
                  ? 'text-white bg-brand-600/20 border border-brand-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.06]'
              )}
            >
              <Icon className={clsx('w-4 h-4 flex-shrink-0', active ? 'text-brand-400' : '')} />
              {!collapsed && <span className="truncate">{item.label}</span>}
              {!collapsed && active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-brand-400" />}
            </Link>
          )
        })}
      </nav>

      {/* User Profile */}
      <div className="p-3 border-t border-[#21262d]">
        <div className={clsx('flex items-center gap-3', collapsed && 'justify-center')}>
          <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center flex-shrink-0 text-xs font-bold text-white">
            {user?.name?.charAt(0) || 'U'}
          </div>
          {!collapsed && (
            <>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-semibold text-white truncate">{user?.name}</div>
                <div className="text-[10px] text-slate-500 truncate">{user?.role?.replace(/_/g, ' ')}</div>
              </div>
              <button onClick={() => dispatch(logout())} className="p-1.5 rounded-lg hover:bg-red-500/10 hover:text-red-400 text-slate-500 transition-colors" title="Logout">
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </>
          )}
        </div>
      </div>
    </aside>
  )
}

import { useSelector } from 'react-redux'
import { RootState } from '../store'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import {
  BedDouble, Users, TrendingUp, DollarSign, ArrowUpRight, ArrowDownRight,
  CalendarCheck, CalendarX, UserCheck, Star, Zap, AlertCircle, CheckCircle2,
  Clock, Coffee, BarChart2, Activity
} from 'lucide-react'
import { clsx } from 'clsx'
import { format } from 'date-fns'

const revenueData = [
  { day: 'Mon', revenue: 185000, rooms: 42 },
  { day: 'Tue', revenue: 220000, rooms: 51 },
  { day: 'Wed', revenue: 198000, rooms: 48 },
  { day: 'Thu', revenue: 267000, rooms: 62 },
  { day: 'Fri', revenue: 312000, rooms: 75 },
  { day: 'Sat', revenue: 398000, rooms: 89 },
  { day: 'Sun', revenue: 285000, rooms: 68 },
]

const occupancyData = [
  { month: 'Jan', occupancy: 72, adr: 6200, revpar: 4464 },
  { month: 'Feb', occupancy: 78, adr: 6800, revpar: 5304 },
  { month: 'Mar', occupancy: 84, adr: 7200, revpar: 6048 },
  { month: 'Apr', occupancy: 68, adr: 5900, revpar: 4012 },
  { month: 'May', occupancy: 76, adr: 6500, revpar: 4940 },
  { month: 'Jun', occupancy: 88, adr: 7800, revpar: 6864 },
]

const sourceData = [
  { name: 'Direct', value: 32, color: '#6366f1' },
  { name: 'Booking.com', value: 28, color: '#3b82f6' },
  { name: 'Corporate', value: 20, color: '#10b981' },
  { name: 'Agoda', value: 10, color: '#f59e0b' },
  { name: 'Expedia', value: 6, color: '#ef4444' },
  { name: 'Others', value: 4, color: '#8b5cf6' },
]

const roomTypeRevenue = [
  { type: 'Standard', revenue: 85000 },
  { type: 'Deluxe', revenue: 142000 },
  { type: 'Executive', revenue: 98000 },
  { type: 'Suite', revenue: 187000 },
  { type: 'Villa', revenue: 94000 },
]

interface KPICardProps {
  title: string
  value: string
  change: number
  icon: React.ElementType
  color: string
  sub?: string
}

function KPICard({ title, value, change, icon: Icon, color, sub }: KPICardProps) {
  const isUp = change >= 0
  return (
    <div className="pms-card p-5 flex flex-col gap-4 hover:border-brand-500/30 transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{title}</div>
          <div className="text-3xl font-bold text-white mt-1.5">{value}</div>
          {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
        </div>
        <div className={clsx('kpi-icon', color)}>
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
      <div className={clsx('flex items-center gap-1.5 text-xs font-semibold', isUp ? 'text-emerald-400' : 'text-red-400')}>
        {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
        {Math.abs(change)}% vs last month
      </div>
    </div>
  )
}

function ReservationRow({ res }: { res: any }) {
  const statusColors: Record<string, string> = {
    CONFIRMED: 'badge-confirmed',
    CHECKED_IN: 'badge-checked-in',
    CHECKED_OUT: 'badge-checked-out',
    CANCELLED: 'badge-cancelled',
    TENTATIVE: 'badge-tentative',
    NO_SHOW: 'badge-no-show',
  }
  return (
    <tr className="border-b border-[#30363d]/50 hover:bg-white/[0.02]">
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-xs font-bold text-white">
            {res.guestName.charAt(0)}
          </div>
          <div>
            <div className="text-sm font-semibold text-white flex items-center gap-1.5">
              {res.guestName}
              {res.isVIP && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
            </div>
            <div className="text-xs text-slate-500">{res.reservationNumber}</div>
          </div>
        </div>
      </td>
      <td className="px-4 py-3 text-sm text-slate-300">{res.roomType}</td>
      <td className="px-4 py-3 text-sm text-slate-300">{res.checkInDate} → {res.checkOutDate}</td>
      <td className="px-4 py-3"><span className={statusColors[res.status]}>{res.status.replace(/_/g, ' ')}</span></td>
      <td className="px-4 py-3 text-sm font-semibold text-white">₹{res.totalAmount.toLocaleString('en-IN')}</td>
    </tr>
  )
}

export default function DashboardPage() {
  const { currentProperty } = useSelector((s: RootState) => s.property)
  const { reservations } = useSelector((s: RootState) => s.reservation)
  const { rooms } = useSelector((s: RootState) => s.room)

  const todayArrivals = reservations.filter(r => r.checkInDate === new Date().toISOString().split('T')[0] && r.status === 'CONFIRMED').length
  const todayDepartures = reservations.filter(r => r.checkOutDate === new Date().toISOString().split('T')[0] && r.status === 'CHECKED_IN').length
  const occupiedRooms = rooms.filter(r => r.status === 'OCCUPIED').length
  const totalRooms = rooms.length
  const occupancyRate = Math.round((occupiedRooms / totalRooms) * 100)
  const dirtyRooms = rooms.filter(r => r.status === 'DIRTY').length
  const oor = rooms.filter(r => r.status === 'OUT_OF_ORDER').length

  const currency = currentProperty?.currency === 'USD' ? '$' : currentProperty?.currency === 'CAD' ? 'C$' : '₹'

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 18 ? 'Afternoon' : 'Evening'} 👋</h1>
          <p className="text-sm text-slate-500 mt-1">
            {currentProperty?.name} • {format(new Date(), 'EEEE, MMMM dd, yyyy')} •
            <span className={clsx(
              'ml-2 text-xs font-bold px-2 py-0.5 rounded-full',
              currentProperty?.pricingModel === 'STATIC'
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-purple-500/20 text-purple-400'
            )}>
              {currentProperty?.pricingModel === 'STATIC' ? '🇮🇳 Static Pricing' : '🇺🇸 Dynamic Pricing'}
            </span>
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="px-3 py-2 bg-[#161b22] border border-[#30363d] rounded-lg flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-xs text-slate-300 font-medium">System Online</span>
          </div>
        </div>
      </div>

      {/* Quick Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
        {[
          { label: 'Arrivals Today', value: todayArrivals, icon: UserCheck, color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Departures Today', value: todayDepartures, icon: CalendarX, color: 'text-orange-400', bg: 'bg-orange-500/10' },
          { label: 'Dirty Rooms', value: dirtyRooms, icon: AlertCircle, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
          { label: 'Out of Order', value: oor, icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
        ].map(s => (
          <div key={s.label} className={clsx('pms-card p-4 flex items-center gap-3', s.bg.replace('bg-', 'border-l-4 border-l-'))}>
            <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center', s.bg)}>
              <s.icon className={clsx('w-5 h-5', s.color)} />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-slate-500">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <KPICard title="Occupancy Rate" value={`${occupancyRate}%`} change={5.2} icon={BedDouble} color="bg-gradient-brand" sub={`${occupiedRooms} / ${totalRooms} rooms`} />
        <KPICard title="Today's Revenue" value={`${currency}3,12,580`} change={12.4} icon={DollarSign} color="bg-gradient-success" sub="Room + F&B + Spa" />
        <KPICard title="ADR" value={`${currency}7,840`} change={3.1} icon={TrendingUp} color="bg-[#1e3a5f]" sub="Avg Daily Rate" />
        <KPICard title="RevPAR" value={`${currency}6,180`} change={-1.8} icon={BarChart2} color="bg-[#3d1a4f]" sub="Rev per Available Room" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Revenue Chart */}
        <div className="xl:col-span-2 pms-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Weekly Revenue</h3>
              <p className="text-xs text-slate-500">This week vs last week</p>
            </div>
            <select className="text-xs bg-[#0d1117] border border-[#30363d] text-slate-400 rounded-lg px-2 py-1">
              <option>This Week</option>
              <option>This Month</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={revenueData}>
              <defs>
                <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
              <XAxis dataKey="day" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '8px', color: '#e2e8f0' }} formatter={(v: any) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
              <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Booking Source */}
        <div className="pms-card p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-white">Booking Sources</h3>
            <p className="text-xs text-slate-500">Revenue mix %</p>
          </div>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie data={sourceData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                {sourceData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '8px', color: '#e2e8f0' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {sourceData.slice(0, 4).map(s => (
              <div key={s.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
                  <span className="text-slate-400">{s.name}</span>
                </div>
                <span className="font-semibold text-white">{s.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Occupancy Trend + Room Revenue */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Occupancy Trend */}
        <div className="xl:col-span-2 pms-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-white">Occupancy & ADR Trend</h3>
              <p className="text-xs text-slate-500">Monthly performance</p>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={occupancyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis yAxisId="left" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
              <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '8px', color: '#e2e8f0' }} />
              <Bar yAxisId="left" dataKey="occupancy" fill="#6366f1" radius={[4,4,0,0]} name="Occupancy %" />
              <Bar yAxisId="right" dataKey="adr" fill="#10b981" radius={[4,4,0,0]} name="ADR (₹)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Room Status Summary */}
        <div className="pms-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Room Status</h3>
          <div className="space-y-3">
            {[
              { label: 'Occupied', count: rooms.filter(r => r.status === 'OCCUPIED').length, total: totalRooms, color: 'bg-blue-500', dot: 'bg-blue-400' },
              { label: 'Vacant', count: rooms.filter(r => r.status === 'VACANT').length, total: totalRooms, color: 'bg-emerald-500', dot: 'bg-emerald-400' },
              { label: 'Dirty', count: rooms.filter(r => r.status === 'DIRTY').length, total: totalRooms, color: 'bg-orange-500', dot: 'bg-orange-400' },
              { label: 'Clean', count: rooms.filter(r => r.status === 'CLEAN').length, total: totalRooms, color: 'bg-emerald-300', dot: 'bg-emerald-300' },
              { label: 'Inspected', count: rooms.filter(r => r.status === 'INSPECTED').length, total: totalRooms, color: 'bg-purple-500', dot: 'bg-purple-400' },
              { label: 'Out of Order', count: rooms.filter(r => r.status === 'OUT_OF_ORDER').length, total: totalRooms, color: 'bg-red-500', dot: 'bg-red-400' },
              { label: 'Maintenance', count: rooms.filter(r => r.status === 'MAINTENANCE').length, total: totalRooms, color: 'bg-yellow-500', dot: 'bg-yellow-400' },
            ].map(s => (
              <div key={s.label}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <div className="flex items-center gap-2">
                    <div className={clsx('w-2 h-2 rounded-full', s.dot)} />
                    <span className="text-slate-400">{s.label}</span>
                  </div>
                  <span className="font-semibold text-white">{s.count}</span>
                </div>
                <div className="w-full h-1.5 bg-[#21262d] rounded-full overflow-hidden">
                  <div className={clsx('h-full rounded-full transition-all', s.color)} style={{ width: `${(s.count / s.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Reservations */}
      <div className="pms-card">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#30363d]">
          <h3 className="text-sm font-semibold text-white">Today's Activity</h3>
          <a href="/reservations" className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1">
            View All Reservations
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="pms-table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Room Type</th>
                <th>Dates</th>
                <th>Status</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {reservations.slice(0, 6).map(r => <ReservationRow key={r.id} res={r} />)}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { BarChart3, Download, FileText, Calendar, TrendingUp, BedDouble, Users, DollarSign, Filter, Printer } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

const reportCategories = [
  { id: 'occupancy', label: 'Occupancy Report', icon: BedDouble, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { id: 'revenue', label: 'Revenue Report', icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { id: 'arrival', label: 'Arrival Report', icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { id: 'departure', label: 'Departure Report', icon: Users, color: 'text-orange-400', bg: 'bg-orange-500/10' },
  { id: 'night-audit', label: 'Night Audit', icon: FileText, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  { id: 'gst', label: 'GST Report', icon: FileText, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  { id: 'channel', label: 'Channel Performance', icon: TrendingUp, color: 'text-brand-400', bg: 'bg-brand-500/10' },
  { id: 'housekeeping', label: 'Housekeeping Report', icon: FileText, color: 'text-slate-400', bg: 'bg-slate-500/10' },
]

const occupancyData = [
  { date: '01 Jun', occupancy: 72, revenue: 185000 }, { date: '02 Jun', occupancy: 78, revenue: 210000 },
  { date: '03 Jun', occupancy: 85, revenue: 245000 }, { date: '04 Jun', occupancy: 91, revenue: 298000 },
  { date: '05 Jun', occupancy: 95, revenue: 342000 }, { date: '06 Jun', occupancy: 88, revenue: 287000 },
  { date: '07 Jun', occupancy: 76, revenue: 198000 },
]
const revenueByType = [
  { type: 'Standard', revenue: 85000 }, { type: 'Deluxe', revenue: 142000 },
  { type: 'Executive', revenue: 98000 }, { type: 'Suite', revenue: 187000 }, { type: 'Villa', revenue: 94000 },
]
const channelData = [
  { channel: 'Direct', bookings: 45, revenue: 387000 },
  { channel: 'Booking.com', bookings: 38, revenue: 312000 },
  { channel: 'Corporate', bookings: 28, revenue: 198000 },
  { channel: 'Agoda', bookings: 15, revenue: 124000 },
  { channel: 'Expedia', bookings: 8, revenue: 67000 },
]

const nightAuditData = [
  { label: 'Total Rooms', value: '18' },
  { label: 'Occupied', value: '13' },
  { label: 'Vacant', value: '3' },
  { label: 'OOO', value: '2' },
  { label: 'Occupancy %', value: '72%' },
  { label: "Today's Arrivals", value: '5' },
  { label: "Today's Departures", value: '4' },
  { label: 'No Shows', value: '1' },
  { label: 'Room Revenue', value: '₹3,12,580' },
  { label: 'F&B Revenue', value: '₹45,200' },
  { label: 'Spa Revenue', value: '₹28,750' },
  { label: 'Total Revenue', value: '₹3,86,530' },
  { label: 'Payments Collected', value: '₹2,84,000' },
  { label: 'Outstanding', value: '₹1,02,530' },
]

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState('occupancy')
  const [dateFrom, setDateFrom] = useState(new Date().toISOString().split('T')[0])
  const [dateTo, setDateTo] = useState(new Date(Date.now()+7*86400000).toISOString().split('T')[0])

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Reports & Analytics</h1>
          <p className="page-subtitle">100+ hotel reports • Export PDF, Excel, CSV</p>
        </div>
        <div className="flex items-center gap-2">
          <input type="date" className="pms-input text-xs w-36" value={dateFrom} onChange={e => setDateFrom(e.target.value)} />
          <span className="text-slate-500 text-xs">to</span>
          <input type="date" className="pms-input text-xs w-36" value={dateTo} onChange={e => setDateTo(e.target.value)} />
          <button onClick={() => toast.success('Report generated!')} className="btn-primary flex items-center gap-2 text-xs"><BarChart3 className="w-4 h-4" />Generate</button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Report List */}
        <div className="lg:col-span-1">
          <div className="pms-card p-3 space-y-1">
            <div className="text-[10px] font-bold text-slate-600 uppercase px-2 py-1.5">Available Reports</div>
            {reportCategories.map(r => (
              <button key={r.id} onClick={() => setActiveReport(r.id)}
                className={clsx('w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-all',
                  activeReport === r.id ? 'bg-brand-600/20 text-brand-300 border border-brand-500/30' : 'text-slate-400 hover:text-white hover:bg-white/5')}>
                <div className={clsx('w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0', r.bg)}>
                  <r.icon className={clsx('w-3.5 h-3.5', r.color)} />
                </div>
                <span className="text-xs font-medium">{r.label}</span>
              </button>
            ))}
          </div>
          <div className="pms-card p-3 mt-3 space-y-2">
            <div className="text-[10px] font-bold text-slate-600 uppercase px-1">Export</div>
            {[
              { label: 'Download PDF', icon: FileText, onClick: () => toast.success('PDF exported!') },
              { label: 'Download Excel', icon: Download, onClick: () => toast.success('Excel exported!') },
              { label: 'Download CSV', icon: Download, onClick: () => toast.success('CSV exported!') },
              { label: 'Print Report', icon: Printer, onClick: () => toast.success('Sent to printer!') },
            ].map(e => (
              <button key={e.label} onClick={e.onClick}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors">
                <e.icon className="w-3.5 h-3.5" />
                {e.label}
              </button>
            ))}
          </div>
        </div>

        {/* Report Content */}
        <div className="lg:col-span-3 space-y-4">
          {activeReport === 'occupancy' && (
            <>
              <div className="pms-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">Occupancy & Revenue Trend (Last 7 Days)</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={occupancyData}>
                    <defs>
                      <linearGradient id="occGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
                    <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis yAxisId="left" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${v}%`} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `${(v/1000).toFixed(0)}k`} />
                    <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '8px', color: '#e2e8f0' }} />
                    <Area yAxisId="left" type="monotone" dataKey="occupancy" stroke="#6366f1" fill="url(#occGrad)" strokeWidth={2} name="Occupancy %" />
                    <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2} dot={false} name="Revenue ₹" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="grid grid-cols-4 gap-3">
                {[
                  { label: 'Avg Occupancy', value: '83.6%', up: true },
                  { label: 'Total Revenue', value: '₹17,65,000', up: true },
                  { label: 'ADR', value: '₹7,840', up: true },
                  { label: 'RevPAR', value: '₹6,554', up: false },
                ].map(k => (
                  <div key={k.label} className="pms-card p-4">
                    <div className="text-xs text-slate-500">{k.label}</div>
                    <div className="text-lg font-bold text-white mt-1">{k.value}</div>
                    <div className={clsx('text-xs mt-0.5', k.up ? 'text-emerald-400' : 'text-red-400')}>{k.up ? '↑' : '↓'} vs last week</div>
                  </div>
                ))}
              </div>
            </>
          )}

          {activeReport === 'revenue' && (
            <div className="pms-card p-5">
              <h3 className="text-sm font-semibold text-white mb-4">Revenue by Room Type</h3>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={revenueByType}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
                  <XAxis dataKey="type" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: '8px', color: '#e2e8f0' }} />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[6,6,0,0]} name="Revenue ₹" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}

          {activeReport === 'channel' && (
            <div className="pms-card overflow-hidden">
              <div className="px-5 py-4 border-b border-[#30363d]">
                <h3 className="text-sm font-semibold text-white">Channel Performance Report</h3>
              </div>
              <table className="pms-table">
                <thead><tr><th>Channel</th><th>Bookings</th><th>Revenue</th><th>Avg Booking Value</th><th>Share %</th></tr></thead>
                <tbody>
                  {channelData.map(c => {
                    const total = channelData.reduce((s, r) => s + r.revenue, 0)
                    return (
                      <tr key={c.channel} className="border-b border-[#30363d]/50">
                        <td className="px-4 py-3 font-semibold text-white">{c.channel}</td>
                        <td className="px-4 py-3 text-slate-300">{c.bookings}</td>
                        <td className="px-4 py-3 text-emerald-400 font-semibold">₹{c.revenue.toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3 text-slate-300">₹{Math.round(c.revenue/c.bookings).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-[#21262d] rounded-full">
                              <div className="h-full bg-brand-500 rounded-full" style={{ width: `${(c.revenue/total)*100}%` }} />
                            </div>
                            <span className="text-xs text-slate-400">{((c.revenue/total)*100).toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {activeReport === 'night-audit' && (
            <div className="pms-card overflow-hidden">
              <div className="px-5 py-4 border-b border-[#30363d] flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Night Audit Report — {new Date().toLocaleDateString('en-IN')}</h3>
                <span className="badge-checked-in">Completed</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-0">
                {nightAuditData.map((row, i) => (
                  <div key={i} className={clsx('px-5 py-3.5 border-b border-r border-[#30363d]/50 flex justify-between items-center', i % 3 === 2 && 'border-r-0')}>
                    <span className="text-xs text-slate-500">{row.label}</span>
                    <span className="text-sm font-semibold text-white">{row.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeReport === 'gst' && (
            <div className="pms-card overflow-hidden">
              <div className="px-5 py-4 border-b border-[#30363d]">
                <h3 className="text-sm font-semibold text-white">GST Report — June 2026</h3>
              </div>
              <table className="pms-table">
                <thead><tr><th>Category</th><th>Taxable Amount</th><th>GST Rate</th><th>CGST</th><th>SGST</th><th>Total GST</th></tr></thead>
                <tbody>
                  {[
                    { cat: 'Room (Below ₹1000/night)', taxable: '0', rate: '0%', cgst: '0', sgst: '0', total: '₹0' },
                    { cat: 'Room (₹1001–₹7499/night)', taxable: '₹4,25,000', rate: '12%', cgst: '₹25,500', sgst: '₹25,500', total: '₹51,000' },
                    { cat: 'Room (Above ₹7500/night)', taxable: '₹8,75,000', rate: '18%', cgst: '₹78,750', sgst: '₹78,750', total: '₹1,57,500' },
                    { cat: 'Restaurant / F&B', taxable: '₹1,25,000', rate: '5%', cgst: '₹3,125', sgst: '₹3,125', total: '₹6,250' },
                    { cat: 'Spa & Wellness', taxable: '₹85,000', rate: '18%', cgst: '₹7,650', sgst: '₹7,650', total: '₹15,300' },
                  ].map((r, i) => (
                    <tr key={i} className="border-b border-[#30363d]/50">
                      <td className="px-4 py-3 text-sm text-white">{r.cat}</td>
                      <td className="px-4 py-3 text-sm text-slate-300">{r.taxable}</td>
                      <td className="px-4 py-3 text-sm text-yellow-400">{r.rate}</td>
                      <td className="px-4 py-3 text-sm text-slate-300">{r.cgst}</td>
                      <td className="px-4 py-3 text-sm text-slate-300">{r.sgst}</td>
                      <td className="px-4 py-3 text-sm font-semibold text-emerald-400">{r.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!['occupancy','revenue','channel','night-audit','gst'].includes(activeReport) && (
            <div className="pms-card p-16 text-center">
              <BarChart3 className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-slate-500 text-sm">Select a date range and click Generate Report</p>
              <button onClick={() => toast.success('Report generated!')} className="btn-primary mt-4">Generate Report</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Wifi, Globe2, CheckCircle2, XCircle, RefreshCw, Zap, BarChart3, Settings } from 'lucide-react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

const channels = [
  { id: 'booking_com', name: 'Booking.com', logo: '🏨', status: 'CONNECTED', rooms: 18, bookingsToday: 3, revenue: 45200, color: 'emerald' },
  { id: 'expedia', name: 'Expedia', logo: '✈️', status: 'CONNECTED', rooms: 18, bookingsToday: 1, revenue: 12400, color: 'emerald' },
  { id: 'agoda', name: 'Agoda', logo: '🌏', status: 'CONNECTED', rooms: 18, bookingsToday: 2, revenue: 28900, color: 'emerald' },
  { id: 'airbnb', name: 'Airbnb', logo: '🏠', status: 'DISCONNECTED', rooms: 0, bookingsToday: 0, revenue: 0, color: 'red' },
  { id: 'makemytrip', name: 'MakeMyTrip', logo: '🇮🇳', status: 'CONNECTED', rooms: 18, bookingsToday: 4, revenue: 38600, color: 'emerald' },
  { id: 'goibibo', name: 'Goibibo', logo: '🎯', status: 'CONNECTED', rooms: 18, bookingsToday: 1, revenue: 9800, color: 'emerald' },
]

export default function ChannelManagerPage() {
  const connected = channels.filter(c => c.status === 'CONNECTED').length
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Channel Manager</h1>
          <p className="page-subtitle">{connected}/{channels.length} channels connected • Real-time sync</p>
        </div>
        <button onClick={() => toast.success('Syncing all channels...')} className="btn-primary flex items-center gap-2"><RefreshCw className="w-4 h-4" />Sync All</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-2">
        {[
          { label: 'Connected Channels', value: connected, color: 'text-emerald-400' },
          { label: "Today's OTA Bookings", value: channels.reduce((s, c) => s + c.bookingsToday, 0), color: 'text-blue-400' },
          { label: "OTA Revenue Today", value: `₹${channels.reduce((s, c) => s + c.revenue, 0).toLocaleString('en-IN')}`, color: 'text-brand-400' },
        ].map(s => (
          <div key={s.label} className="pms-card p-4">
            <div className={clsx('text-2xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {channels.map(ch => (
          <div key={ch.id} className={clsx('pms-card p-5 border-l-4', ch.status === 'CONNECTED' ? 'border-l-emerald-500' : 'border-l-red-500')}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{ch.logo}</span>
                <div>
                  <h3 className="font-semibold text-white">{ch.name}</h3>
                  <div className={clsx('flex items-center gap-1.5 text-xs', ch.status === 'CONNECTED' ? 'text-emerald-400' : 'text-red-400')}>
                    {ch.status === 'CONNECTED' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                    {ch.status}
                  </div>
                </div>
              </div>
              <button className="btn-icon p-1.5"><Settings className="w-3.5 h-3.5" /></button>
            </div>
            {ch.status === 'CONNECTED' ? (
              <div className="grid grid-cols-3 gap-2 text-center">
                <div><div className="text-sm font-bold text-white">{ch.rooms}</div><div className="text-[10px] text-slate-500">Rooms</div></div>
                <div><div className="text-sm font-bold text-blue-400">{ch.bookingsToday}</div><div className="text-[10px] text-slate-500">Today</div></div>
                <div><div className="text-xs font-bold text-emerald-400">₹{(ch.revenue/1000).toFixed(0)}k</div><div className="text-[10px] text-slate-500">Revenue</div></div>
              </div>
            ) : (
              <button onClick={() => toast.success(`Connecting to ${ch.name}...`)} className="btn-primary w-full text-xs">Connect Channel</button>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

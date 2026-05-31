import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { addGuest, Guest } from '../store/slices/guestSlice'
import {
  Users, Search, Plus, Star, Building2, MapPin, Phone, Mail,
  TrendingUp, Calendar, Award, X, Eye, Edit2, ChevronRight
} from 'lucide-react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

const guestTypeConfig: Record<string, { label: string; color: string; bg: string }> = {
  VIP:          { label: 'VIP',          color: 'text-yellow-400',  bg: 'bg-yellow-500/15' },
  CORPORATE:    { label: 'Corporate',    color: 'text-blue-400',    bg: 'bg-blue-500/15' },
  TRAVEL_AGENT: { label: 'Travel Agent', color: 'text-purple-400',  bg: 'bg-purple-500/15' },
  REGULAR:      { label: 'Regular',      color: 'text-slate-400',   bg: 'bg-slate-500/15' },
  BLACKLISTED:  { label: 'Blacklisted',  color: 'text-red-400',     bg: 'bg-red-500/15' },
}

function GuestCard({ guest, onClick }: { guest: Guest; onClick: () => void }) {
  const cfg = guestTypeConfig[guest.guestType]
  return (
    <div onClick={onClick} className="pms-card-hover p-5 cursor-pointer">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-gradient-brand flex items-center justify-center font-bold text-white text-lg flex-shrink-0">
          {guest.firstName.charAt(0)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <h3 className="font-semibold text-white truncate">{guest.salutation} {guest.firstName} {guest.lastName}</h3>
            <span className={clsx('badge text-[10px]', cfg.bg, cfg.color)}>{cfg.label}</span>
          </div>
          {guest.company && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
              <Building2 className="w-3 h-3" />{guest.company}
            </div>
          )}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-1.5">
            <MapPin className="w-3 h-3" />{guest.city || guest.nationality}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <Phone className="w-3 h-3" />{guest.phone}
          </div>
        </div>
      </div>
      <div className="mt-4 pt-4 border-t border-[#30363d] grid grid-cols-3 gap-3 text-center">
        <div>
          <div className="text-sm font-bold text-white">{guest.totalStays}</div>
          <div className="text-[10px] text-slate-500">Stays</div>
        </div>
        <div>
          <div className="text-sm font-bold text-emerald-400">₹{(guest.totalRevenue/1000).toFixed(0)}k</div>
          <div className="text-[10px] text-slate-500">Revenue</div>
        </div>
        <div>
          <div className="text-sm font-bold text-yellow-400">{guest.loyaltyPoints.toLocaleString()}</div>
          <div className="text-[10px] text-slate-500">Points</div>
        </div>
      </div>
    </div>
  )
}

function GuestDetailModal({ guest, onClose }: { guest: Guest; onClose: () => void }) {
  const cfg = guestTypeConfig[guest.guestType]
  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content p-6 max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-brand flex items-center justify-center font-bold text-white text-2xl">
              {guest.firstName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-white">{guest.salutation} {guest.firstName} {guest.lastName}</h2>
                <span className={clsx('badge', cfg.bg, cfg.color)}>{cfg.label}</span>
              </div>
              <p className="text-sm text-slate-500">{guest.nationality} • Since {guest.createdAt}</p>
            </div>
          </div>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Total Stays', value: guest.totalStays, icon: Calendar, color: 'text-blue-400' },
            { label: 'Revenue', value: `₹${(guest.totalRevenue/1000).toFixed(0)}k`, icon: TrendingUp, color: 'text-emerald-400' },
            { label: 'Loyalty Pts', value: guest.loyaltyPoints.toLocaleString(), icon: Award, color: 'text-yellow-400' },
            { label: 'Last Stay', value: guest.lastStayDate || 'N/A', icon: Calendar, color: 'text-slate-400' },
          ].map(s => (
            <div key={s.label} className="pms-card p-3 text-center">
              <s.icon className={clsx('w-4 h-4 mx-auto mb-1', s.color)} />
              <div className={clsx('text-sm font-bold', s.color)}>{s.value}</div>
              <div className="text-[10px] text-slate-500">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          <div className="pms-card p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Contact</h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300"><Mail className="w-3.5 h-3.5 text-slate-500" />{guest.email}</div>
              <div className="flex items-center gap-2 text-slate-300"><Phone className="w-3.5 h-3.5 text-slate-500" />{guest.phone}</div>
              {guest.company && <div className="flex items-center gap-2 text-slate-300"><Building2 className="w-3.5 h-3.5 text-slate-500" />{guest.company}</div>}
              {guest.city && <div className="flex items-center gap-2 text-slate-300"><MapPin className="w-3.5 h-3.5 text-slate-500" />{guest.city}, {guest.country}</div>}
            </div>
          </div>
          <div className="pms-card p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Documents</h3>
            <div className="space-y-2 text-xs">
              {guest.passportNumber ? (
                <>
                  <div className="flex justify-between"><span className="text-slate-500">Passport</span><span className="text-white">{guest.passportNumber}</span></div>
                  {guest.passportExpiry && <div className="flex justify-between"><span className="text-slate-500">Expiry</span><span className="text-white">{guest.passportExpiry}</span></div>}
                </>
              ) : <div className="text-slate-600">No documents on file</div>}
              {guest.dateOfBirth && <div className="flex justify-between"><span className="text-slate-500">DOB</span><span className="text-white">{guest.dateOfBirth}</span></div>}
            </div>
          </div>
        </div>

        {/* Preferences */}
        {guest.preferences && (
          <div className="pms-card p-4 mb-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase mb-2">Preferences & Special Requests</h3>
            <p className="text-xs text-slate-300">{guest.preferences}</p>
          </div>
        )}

        <div className="flex gap-2">
          <button className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />New Reservation</button>
          <button className="btn-secondary flex items-center gap-2"><Edit2 className="w-4 h-4" />Edit Profile</button>
        </div>
      </div>
    </div>
  )
}

function AddGuestModal({ onClose }: { onClose: () => void }) {
  const dispatch = useDispatch()
  const [form, setForm] = useState({
    salutation: 'Mr', firstName: '', lastName: '', email: '', phone: '',
    nationality: 'Indian', guestType: 'REGULAR' as Guest['guestType'],
    company: '', city: '', country: 'India', passportNumber: '', dateOfBirth: '',
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const g: Guest = {
      id: `gst_${Date.now()}`,
      ...form,
      loyaltyPoints: 0,
      totalStays: 0,
      totalRevenue: 0,
      createdAt: new Date().toISOString().split('T')[0],
    }
    dispatch(addGuest(g))
    toast.success(`Guest ${form.firstName} ${form.lastName} added!`)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-white">Add New Guest</h2>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-4 gap-3">
            <div>
              <label className="pms-label">Salutation</label>
              <select className="pms-select" value={form.salutation} onChange={e => setForm({...form, salutation: e.target.value})}>
                {['Mr', 'Mrs', 'Ms', 'Dr', 'Prof'].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="col-span-1">
              <label className="pms-label">First Name *</label>
              <input required className="pms-input" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} />
            </div>
            <div className="col-span-2">
              <label className="pms-label">Last Name</label>
              <input className="pms-input" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="pms-label">Email</label><input type="email" className="pms-input" value={form.email} onChange={e => setForm({...form, email: e.target.value})} /></div>
            <div><label className="pms-label">Phone *</label><input required className="pms-input" value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} /></div>
            <div><label className="pms-label">Nationality</label><input className="pms-input" value={form.nationality} onChange={e => setForm({...form, nationality: e.target.value})} /></div>
            <div><label className="pms-label">Guest Type</label>
              <select className="pms-select" value={form.guestType} onChange={e => setForm({...form, guestType: e.target.value as any})}>
                {Object.keys(guestTypeConfig).filter(k => k !== 'BLACKLISTED').map(k => <option key={k} value={k}>{guestTypeConfig[k].label}</option>)}
              </select>
            </div>
            <div><label className="pms-label">Company</label><input className="pms-input" value={form.company} onChange={e => setForm({...form, company: e.target.value})} /></div>
            <div><label className="pms-label">Date of Birth</label><input type="date" className="pms-input" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})} /></div>
            <div><label className="pms-label">Passport No.</label><input className="pms-input" value={form.passportNumber} onChange={e => setForm({...form, passportNumber: e.target.value})} /></div>
            <div><label className="pms-label">Country</label><input className="pms-input" value={form.country} onChange={e => setForm({...form, country: e.target.value})} /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Add Guest</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function GuestsPage() {
  const { guests } = useSelector((s: RootState) => s.guest)
  const [search, setSearch] = useState('')
  const [typeFilter, setTypeFilter] = useState('ALL')
  const [selectedGuest, setSelectedGuest] = useState<Guest | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [view, setView] = useState<'grid' | 'table'>('grid')

  const filtered = guests.filter(g => {
    const matchType = typeFilter === 'ALL' || g.guestType === typeFilter
    const q = search.toLowerCase()
    const matchSearch = !search || `${g.firstName} ${g.lastName} ${g.email} ${g.phone} ${g.company}`.toLowerCase().includes(q)
    return matchType && matchSearch
  })

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Guest CRM</h1>
          <p className="page-subtitle">{guests.length} total guests • {guests.filter(g => g.guestType === 'VIP').length} VIPs</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />Add Guest</button>
      </div>

      {/* Type Filter */}
      <div className="flex gap-2 flex-wrap">
        {['ALL', ...Object.keys(guestTypeConfig)].map(t => (
          <button key={t} onClick={() => setTypeFilter(t)}
            className={clsx('px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
              typeFilter === t ? 'bg-brand-600/20 text-brand-300 border-brand-500/50' : 'border-[#30363d] text-slate-400 hover:text-white')}>
            {t === 'ALL' ? 'All Guests' : guestTypeConfig[t].label}
            {t !== 'ALL' && ` (${guests.filter(g => g.guestType === t).length})`}
          </button>
        ))}
        <div className="ml-auto">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input className="pms-input pl-9 w-64" placeholder="Search guests..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Guest Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map(g => <GuestCard key={g.id} guest={g} onClick={() => setSelectedGuest(g)} />)}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-slate-500">
          <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No guests found</p>
        </div>
      )}

      {selectedGuest && <GuestDetailModal guest={selectedGuest} onClose={() => setSelectedGuest(null)} />}
      {showAdd && <AddGuestModal onClose={() => setShowAdd(false)} />}
    </div>
  )
}

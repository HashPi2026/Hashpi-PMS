import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { addReservation, updateReservation, setSelectedReservation, Reservation } from '../store/slices/reservationSlice'
import {
  Plus, Search, Filter, Download, Eye, Edit2, CheckCircle,
  XCircle, Clock, UserCheck, Star, Phone, Mail, CalendarDays,
  BedDouble, ChevronDown, X, Printer, RefreshCw
} from 'lucide-react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'
import { format } from 'date-fns'

const statusFilters = ['ALL', 'CONFIRMED', 'TENTATIVE', 'CHECKED_IN', 'CHECKED_OUT', 'CANCELLED', 'NO_SHOW']

const sourceLabels: Record<string, string> = {
  WALK_IN: 'Walk-in', DIRECT: 'Direct', PHONE: 'Phone',
  OTA_BOOKING_COM: 'Booking.com', OTA_EXPEDIA: 'Expedia', OTA_AGODA: 'Agoda',
  OTA_AIRBNB: 'Airbnb', OTA_MAKEMYTRIP: 'MakeMyTrip', OTA_GOIBIBO: 'Goibibo',
  CORPORATE: 'Corporate', TRAVEL_AGENT: 'Travel Agent', WEBSITE: 'Website',
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    CONFIRMED: 'badge-confirmed', TENTATIVE: 'badge-tentative',
    CHECKED_IN: 'badge-checked-in', CHECKED_OUT: 'badge-checked-out',
    CANCELLED: 'badge-cancelled', NO_SHOW: 'badge-no-show', WAITLISTED: 'badge-tentative',
  }
  return <span className={map[status] || 'badge'}>{status.replace(/_/g, ' ')}</span>
}

function CreateReservationModal({ onClose }: { onClose: () => void }) {
  const dispatch = useDispatch()
  const { currentProperty } = useSelector((s: RootState) => s.property)
  const currency = currentProperty?.currency === 'USD' ? '$' : currentProperty?.currency === 'CAD' ? 'C$' : '₹'
  const [form, setForm] = useState({
    guestName: '', guestEmail: '', guestPhone: '', roomType: 'Deluxe Room',
    checkInDate: new Date().toISOString().split('T')[0],
    checkOutDate: new Date(Date.now() + 2*86400000).toISOString().split('T')[0],
    adults: 2, children: 0, ratePlan: 'EP (Room Only)',
    source: 'DIRECT', specialRequests: '',
  })

  const roomTypes = ['Standard Room', 'Deluxe Room', 'Executive Room', 'Deluxe Suite', 'Presidential Suite', 'Villa Suite']
  const ratePlans = ['EP (Room Only)', 'CP (Bed & Breakfast)', 'MAP (Half Board)', 'AP (Full Board)']
  const priceMap: Record<string, number> = {
    'Standard Room': 3500, 'Deluxe Room': 5500, 'Executive Room': 8000,
    'Deluxe Suite': 12000, 'Presidential Suite': 25000, 'Villa Suite': 30000,
  }

  const nights = Math.max(1, Math.ceil((new Date(form.checkOutDate).getTime() - new Date(form.checkInDate).getTime()) / 86400000))
  const ratePerNight = priceMap[form.roomType] || 5000
  const total = ratePerNight * nights

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const newRes: Reservation = {
      id: `res_${Date.now()}`,
      reservationNumber: `${currentProperty?.code || 'PMS'}-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      guestName: form.guestName,
      guestEmail: form.guestEmail,
      guestPhone: form.guestPhone,
      roomType: form.roomType,
      checkInDate: form.checkInDate,
      checkOutDate: form.checkOutDate,
      nights,
      adults: form.adults,
      children: form.children,
      status: 'CONFIRMED',
      source: form.source as any,
      ratePlan: form.ratePlan,
      ratePerNight,
      totalAmount: total,
      paidAmount: 0,
      balance: total,
      specialRequests: form.specialRequests,
      isVIP: false,
      createdAt: new Date().toISOString().split('T')[0],
    }
    dispatch(addReservation(newRes))
    toast.success(`Reservation ${newRes.reservationNumber} created!`)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-lg font-bold text-white">New Reservation</h2>
            <p className="text-xs text-slate-500">{currentProperty?.name}</p>
          </div>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="pms-label">Guest Name *</label>
              <input required className="pms-input" placeholder="Full name" value={form.guestName} onChange={e => setForm({...form, guestName: e.target.value})} />
            </div>
            <div>
              <label className="pms-label">Email</label>
              <input type="email" className="pms-input" placeholder="guest@email.com" value={form.guestEmail} onChange={e => setForm({...form, guestEmail: e.target.value})} />
            </div>
            <div>
              <label className="pms-label">Phone</label>
              <input className="pms-input" placeholder="+91 98765 43210" value={form.guestPhone} onChange={e => setForm({...form, guestPhone: e.target.value})} />
            </div>
            <div>
              <label className="pms-label">Check-In Date *</label>
              <input type="date" required className="pms-input" value={form.checkInDate} onChange={e => setForm({...form, checkInDate: e.target.value})} />
            </div>
            <div>
              <label className="pms-label">Check-Out Date *</label>
              <input type="date" required className="pms-input" value={form.checkOutDate} onChange={e => setForm({...form, checkOutDate: e.target.value})} />
            </div>
            <div>
              <label className="pms-label">Room Type *</label>
              <select className="pms-select" value={form.roomType} onChange={e => setForm({...form, roomType: e.target.value})}>
                {roomTypes.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="pms-label">Rate Plan</label>
              <select className="pms-select" value={form.ratePlan} onChange={e => setForm({...form, ratePlan: e.target.value})}>
                {ratePlans.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="pms-label">Adults</label>
              <input type="number" min={1} max={6} className="pms-input" value={form.adults} onChange={e => setForm({...form, adults: +e.target.value})} />
            </div>
            <div>
              <label className="pms-label">Children</label>
              <input type="number" min={0} max={4} className="pms-input" value={form.children} onChange={e => setForm({...form, children: +e.target.value})} />
            </div>
            <div>
              <label className="pms-label">Booking Source</label>
              <select className="pms-select" value={form.source} onChange={e => setForm({...form, source: e.target.value})}>
                {Object.entries(sourceLabels).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div>
              <label className="pms-label">Rate per Night</label>
              <div className="pms-input flex items-center gap-2 cursor-not-allowed opacity-70">
                <span className="text-slate-400">{currency}</span>
                <span className="font-semibold text-white">{ratePerNight.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="col-span-2">
              <label className="pms-label">Special Requests</label>
              <textarea className="pms-input h-20 resize-none" placeholder="High floor, sea view, baby cot, etc." value={form.specialRequests} onChange={e => setForm({...form, specialRequests: e.target.value})} />
            </div>
          </div>

          {/* Price Summary */}
          <div className="bg-brand-600/10 border border-brand-500/30 rounded-xl p-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-400">{nights} night{nights > 1 ? 's' : ''} × {currency}{ratePerNight.toLocaleString('en-IN')}</span>
              <span className="text-white">{currency}{total.toLocaleString('en-IN')}</span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-slate-400">GST (12%)</span>
              <span className="text-white">{currency}{Math.round(total * 0.12).toLocaleString('en-IN')}</span>
            </div>
            <div className="border-t border-brand-500/30 pt-2 flex justify-between font-bold">
              <span className="text-white">Grand Total</span>
              <span className="text-brand-400 text-lg">{currency}{Math.round(total * 1.12).toLocaleString('en-IN')}</span>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" className="btn-primary flex-1">Create Reservation</button>
          </div>
        </form>
      </div>
    </div>
  )
}

function ReservationDetailModal({ reservation, onClose }: { reservation: Reservation; onClose: () => void }) {
  const dispatch = useDispatch()

  const handleCheckIn = () => {
    dispatch(updateReservation({ id: reservation.id, status: 'CHECKED_IN', actualCheckIn: new Date().toISOString() } as any))
    toast.success(`${reservation.guestName} checked in successfully!`)
    onClose()
  }
  const handleCheckOut = () => {
    dispatch(updateReservation({ id: reservation.id, status: 'CHECKED_OUT' }))
    toast.success(`${reservation.guestName} checked out successfully!`)
    onClose()
  }
  const handleCancel = () => {
    dispatch(updateReservation({ id: reservation.id, status: 'CANCELLED' }))
    toast.error(`Reservation ${reservation.reservationNumber} cancelled`)
    onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content p-6 max-w-3xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-bold text-white">{reservation.reservationNumber}</h2>
              <StatusBadge status={reservation.status} />
              {reservation.isVIP && <span className="badge-vip">VIP</span>}
            </div>
            <p className="text-xs text-slate-500 mt-1">Booked via {sourceLabels[reservation.source]}</p>
          </div>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          {/* Guest Info */}
          <div className="pms-card p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Guest Information</h3>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 rounded-full bg-gradient-brand flex items-center justify-center font-bold text-white">
                {reservation.guestName.charAt(0)}
              </div>
              <div>
                <div className="font-semibold text-white">{reservation.guestName}</div>
                <div className="text-xs text-slate-500">{reservation.nationality}</div>
              </div>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-400"><Mail className="w-3.5 h-3.5" />{reservation.guestEmail}</div>
              <div className="flex items-center gap-2 text-slate-400"><Phone className="w-3.5 h-3.5" />{reservation.guestPhone}</div>
            </div>
          </div>

          {/* Stay Details */}
          <div className="pms-card p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Stay Details</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between"><span className="text-slate-500">Room Type</span><span className="text-white font-medium">{reservation.roomType}</span></div>
              {reservation.roomNumber && <div className="flex justify-between"><span className="text-slate-500">Room No.</span><span className="text-white font-medium">#{reservation.roomNumber}</span></div>}
              <div className="flex justify-between"><span className="text-slate-500">Check-In</span><span className="text-white font-medium">{reservation.checkInDate}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Check-Out</span><span className="text-white font-medium">{reservation.checkOutDate}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Nights</span><span className="text-white font-medium">{reservation.nights}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Guests</span><span className="text-white font-medium">{reservation.adults}A + {reservation.children}C</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Rate Plan</span><span className="text-white font-medium">{reservation.ratePlan}</span></div>
            </div>
          </div>
        </div>

        {/* Billing */}
        <div className="pms-card p-4 mb-4">
          <h3 className="text-xs font-semibold text-slate-500 uppercase mb-3">Billing Summary</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-slate-400">Room Charges</span><span className="text-white">₹{reservation.totalAmount.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between"><span className="text-slate-400">GST (12%)</span><span className="text-white">₹{Math.round(reservation.totalAmount * 0.12).toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between font-bold border-t border-[#30363d] pt-2"><span className="text-white">Grand Total</span><span className="text-brand-400">₹{Math.round(reservation.totalAmount * 1.12).toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-400">Paid</span><span className="text-emerald-400">₹{reservation.paidAmount.toLocaleString('en-IN')}</span></div>
            <div className="flex justify-between text-xs"><span className="text-slate-400">Balance Due</span><span className={reservation.balance > 0 ? 'text-red-400' : 'text-emerald-400'}>₹{reservation.balance.toLocaleString('en-IN')}</span></div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 flex-wrap">
          {reservation.status === 'CONFIRMED' && <button onClick={handleCheckIn} className="btn-success flex items-center gap-2"><UserCheck className="w-4 h-4" />Check In</button>}
          {reservation.status === 'CHECKED_IN' && <button onClick={handleCheckOut} className="btn-primary flex items-center gap-2"><CheckCircle className="w-4 h-4" />Check Out</button>}
          {['CONFIRMED', 'TENTATIVE'].includes(reservation.status) && <button onClick={handleCancel} className="btn-danger flex items-center gap-2"><XCircle className="w-4 h-4" />Cancel</button>}
          <button className="btn-secondary flex items-center gap-2"><Printer className="w-4 h-4" />Print Invoice</button>
          <button className="btn-ghost flex items-center gap-2"><Edit2 className="w-4 h-4" />Modify</button>
        </div>
      </div>
    </div>
  )
}

export default function ReservationsPage() {
  const dispatch = useDispatch()
  const { reservations } = useSelector((s: RootState) => s.reservation)
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [selectedRes, setSelectedRes] = useState<Reservation | null>(null)
  const [dateFrom, setDateFrom] = useState('')

  const filtered = reservations.filter(r => {
    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter
    const matchSearch = !search || r.guestName.toLowerCase().includes(search.toLowerCase()) ||
      r.reservationNumber.toLowerCase().includes(search.toLowerCase()) ||
      r.roomType.toLowerCase().includes(search.toLowerCase())
    return matchStatus && matchSearch
  })

  const totalRevenue = filtered.reduce((sum, r) => sum + r.totalAmount, 0)

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Reservations</h1>
          <p className="page-subtitle">{filtered.length} reservations • ₹{totalRevenue.toLocaleString('en-IN')} total revenue</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary flex items-center gap-2"><Download className="w-4 h-4" />Export</button>
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />New Reservation</button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
        {statusFilters.slice(1).map(s => {
          const count = reservations.filter(r => r.status === s).length
          const colors: Record<string, string> = { CONFIRMED: 'text-blue-400', TENTATIVE: 'text-yellow-400', CHECKED_IN: 'text-emerald-400', CHECKED_OUT: 'text-slate-400', CANCELLED: 'text-red-400', NO_SHOW: 'text-orange-400' }
          return (
            <button key={s} onClick={() => setStatusFilter(s)}
              className={clsx('pms-card p-3 text-center hover:border-brand-500/30 transition-all', statusFilter === s && 'border-brand-500/50 bg-brand-600/10')}>
              <div className={clsx('text-2xl font-bold', colors[s])}>{count}</div>
              <div className="text-[10px] text-slate-500 mt-1">{s.replace(/_/g, ' ')}</div>
            </button>
          )
        })}
      </div>

      {/* Filters */}
      <div className="pms-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input className="pms-input pl-9" placeholder="Search guest, reservation no., room type..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2">
          <select className="pms-select w-40" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            {statusFilters.map(s => <option key={s} value={s}>{s === 'ALL' ? 'All Status' : s.replace(/_/g, ' ')}</option>)}
          </select>
          <input type="date" className="pms-input w-40" value={dateFrom} onChange={e => setDateFrom(e.target.value)} placeholder="Check-in date" />
          <button className="btn-secondary flex items-center gap-2"><RefreshCw className="w-4 h-4" /></button>
        </div>
      </div>

      {/* Reservations Table */}
      <div className="pms-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="pms-table">
            <thead>
              <tr>
                <th>Guest</th>
                <th>Reservation #</th>
                <th>Room Type</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Nights</th>
                <th>Status</th>
                <th>Source</th>
                <th>Amount</th>
                <th>Balance</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(r => (
                <tr key={r.id} className="border-b border-[#30363d]/50 hover:bg-white/[0.02] cursor-pointer" onClick={() => setSelectedRes(r)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                        {r.guestName.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-white flex items-center gap-1">
                          {r.guestName}
                          {r.isVIP && <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />}
                        </div>
                        <div className="text-xs text-slate-500">{r.guestPhone}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{r.reservationNumber}</td>
                  <td className="px-4 py-3 text-sm text-slate-300">
                    <div>{r.roomType}</div>
                    {r.roomNumber && <div className="text-xs text-slate-500">Room #{r.roomNumber}</div>}
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-300">{r.checkInDate}</td>
                  <td className="px-4 py-3 text-sm text-slate-300">{r.checkOutDate}</td>
                  <td className="px-4 py-3 text-sm text-center text-slate-300">{r.nights}</td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                  <td className="px-4 py-3 text-xs text-slate-400">{sourceLabels[r.source]}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-white">₹{r.totalAmount.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3 text-sm">
                    <span className={r.balance > 0 ? 'text-red-400' : 'text-emerald-400'}>
                      ₹{r.balance.toLocaleString('en-IN')}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={e => { e.stopPropagation(); setSelectedRes(r) }} className="btn-icon p-1.5"><Eye className="w-3.5 h-3.5" /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="text-center py-16 text-slate-500">
              <CalendarDays className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No reservations found</p>
            </div>
          )}
        </div>
      </div>

      {showCreate && <CreateReservationModal onClose={() => setShowCreate(false)} />}
      {selectedRes && <ReservationDetailModal reservation={selectedRes} onClose={() => setSelectedRes(null)} />}
    </div>
  )
}

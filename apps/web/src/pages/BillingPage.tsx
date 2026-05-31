import { useState } from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '../store'
import {
  Receipt, Plus, CreditCard, Banknote, Smartphone, Printer,
  Download, X, ChevronDown, CheckCircle2, AlertCircle, Building2
} from 'lucide-react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

interface FolioCharge {
  id: string; description: string; type: string; amount: number; taxRate: number; date: string; voided?: boolean
}
interface Folio {
  id: string; folioNumber: string; reservationNumber: string; guestName: string; roomNumber: string
  checkIn: string; checkOut: string; charges: FolioCharge[]
  paidAmount: number; status: 'OPEN' | 'CLOSED'
}

const demoFolios: Folio[] = [
  {
    id: 'f001', folioNumber: 'FOLIO-2026-0123', reservationNumber: 'GPH-2026-00123',
    guestName: 'Arjun Sharma', roomNumber: '301', checkIn: new Date().toISOString().split('T')[0],
    checkOut: new Date(Date.now()+3*86400000).toISOString().split('T')[0],
    paidAmount: 10000, status: 'OPEN',
    charges: [
      { id: 'c1', description: 'Room Charges (Night 1)', type: 'ROOM', amount: 12000, taxRate: 12, date: new Date().toISOString().split('T')[0] },
      { id: 'c2', description: 'Room Charges (Night 2)', type: 'ROOM', amount: 12000, taxRate: 12, date: new Date(Date.now()+86400000).toISOString().split('T')[0] },
      { id: 'c3', description: 'Restaurant – Dinner', type: 'FOOD', amount: 3200, taxRate: 5, date: new Date().toISOString().split('T')[0] },
      { id: 'c4', description: 'Mini Bar Consumption', type: 'MINIBAR', amount: 850, taxRate: 18, date: new Date().toISOString().split('T')[0] },
      { id: 'c5', description: 'Spa Service – Couple Massage', type: 'SPA', amount: 6500, taxRate: 18, date: new Date().toISOString().split('T')[0] },
    ],
  },
  {
    id: 'f002', folioNumber: 'FOLIO-2026-0124', reservationNumber: 'GPH-2026-00124',
    guestName: 'Priya Mehta', roomNumber: '205', checkIn: new Date().toISOString().split('T')[0],
    checkOut: new Date(Date.now()+86400000).toISOString().split('T')[0],
    paidAmount: 2000, status: 'OPEN',
    charges: [
      { id: 'c6', description: 'Room Charges (1 Night)', type: 'ROOM', amount: 8000, taxRate: 12, date: new Date().toISOString().split('T')[0] },
      { id: 'c7', description: 'Breakfast', type: 'FOOD', amount: 800, taxRate: 5, date: new Date().toISOString().split('T')[0] },
    ],
  },
]

const chargeTypeColors: Record<string, string> = {
  ROOM: 'text-blue-400', FOOD: 'text-emerald-400', MINIBAR: 'text-yellow-400',
  SPA: 'text-purple-400', BEVERAGE: 'text-orange-400', LAUNDRY: 'text-cyan-400',
  TELEPHONE: 'text-slate-400', MISCELLANEOUS: 'text-slate-400',
}

function FolioDetail({ folio, onClose }: { folio: Folio; onClose: () => void }) {
  const [charges, setCharges] = useState(folio.charges)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('CASH')

  const subtotal = charges.filter(c => !c.voided).reduce((s, c) => s + c.amount, 0)
  const taxTotal = charges.filter(c => !c.voided).reduce((s, c) => s + (c.amount * c.taxRate / 100), 0)
  const grandTotal = subtotal + taxTotal
  const balance = grandTotal - folio.paidAmount

  const handleAddCharge = (desc: string, type: string, amount: number) => {
    const newCharge: FolioCharge = {
      id: `c${Date.now()}`, description: desc, type, amount, taxRate: 12,
      date: new Date().toISOString().split('T')[0],
    }
    setCharges(prev => [...prev, newCharge])
    toast.success(`Charge added: ₹${amount.toLocaleString()}`)
  }

  const handlePayment = () => {
    const amt = parseFloat(paymentAmount)
    if (!amt || amt <= 0) { toast.error('Enter valid amount'); return }
    toast.success(`Payment of ₹${amt.toLocaleString()} received via ${paymentMethod}`)
    setPaymentAmount('')
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-content p-0 max-w-3xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#30363d] bg-[#0d1117]">
          <div>
            <h2 className="text-lg font-bold text-white">{folio.folioNumber}</h2>
            <p className="text-xs text-slate-500">{folio.guestName} • Room {folio.roomNumber} • {folio.reservationNumber}</p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => toast.success('Invoice sent!')} className="btn-secondary text-xs flex items-center gap-1.5"><Printer className="w-3.5 h-3.5" />Print Invoice</button>
            <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
          </div>
        </div>

        <div className="grid grid-cols-3 h-[600px]">
          {/* Charges List */}
          <div className="col-span-2 overflow-y-auto">
            <div className="p-4 border-b border-[#30363d] flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">Charges</h3>
              <div className="flex gap-2">
                <button onClick={() => handleAddCharge('Restaurant Charges', 'FOOD', 1200)} className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-1 rounded-lg hover:bg-emerald-500/20">+ F&B</button>
                <button onClick={() => handleAddCharge('Laundry Service', 'LAUNDRY', 450)} className="text-xs text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-1 rounded-lg hover:bg-cyan-500/20">+ Laundry</button>
                <button onClick={() => handleAddCharge('Minibar', 'MINIBAR', 650)} className="text-xs text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-2 py-1 rounded-lg hover:bg-yellow-500/20">+ Minibar</button>
              </div>
            </div>
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-[#30363d]">
                  <th className="px-4 py-2 text-left text-slate-500">Description</th>
                  <th className="px-4 py-2 text-center text-slate-500">Type</th>
                  <th className="px-4 py-2 text-center text-slate-500">GST%</th>
                  <th className="px-4 py-2 text-right text-slate-500">Amount</th>
                  <th className="px-4 py-2 text-right text-slate-500">Tax</th>
                  <th className="px-4 py-2 text-right text-slate-500">Total</th>
                </tr>
              </thead>
              <tbody>
                {charges.map(c => (
                  <tr key={c.id} className={clsx('border-b border-[#30363d]/50', c.voided && 'opacity-40 line-through')}>
                    <td className="px-4 py-2.5">
                      <div className="text-white">{c.description}</div>
                      <div className="text-slate-600">{c.date}</div>
                    </td>
                    <td className="px-4 py-2.5 text-center">
                      <span className={clsx('text-[10px] font-bold', chargeTypeColors[c.type] || 'text-slate-400')}>{c.type}</span>
                    </td>
                    <td className="px-4 py-2.5 text-center text-slate-400">{c.taxRate}%</td>
                    <td className="px-4 py-2.5 text-right text-slate-300">₹{c.amount.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-2.5 text-right text-slate-400">₹{Math.round(c.amount * c.taxRate / 100).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-2.5 text-right font-semibold text-white">₹{Math.round(c.amount * (1 + c.taxRate/100)).toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary & Payment */}
          <div className="border-l border-[#30363d] flex flex-col bg-[#0d1117]">
            <div className="p-4 flex-1">
              <h3 className="text-sm font-semibold text-white mb-3">Bill Summary</h3>
              <div className="space-y-2 text-sm mb-4">
                <div className="flex justify-between"><span className="text-slate-400">Subtotal</span><span className="text-white">₹{subtotal.toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between"><span className="text-slate-400">GST</span><span className="text-white">₹{Math.round(taxTotal).toLocaleString('en-IN')}</span></div>
                <div className="flex justify-between font-bold border-t border-[#30363d] pt-2">
                  <span className="text-white">Grand Total</span>
                  <span className="text-brand-400">₹{Math.round(grandTotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-xs"><span className="text-slate-500">Paid</span><span className="text-emerald-400">₹{folio.paidAmount.toLocaleString('en-IN')}</span></div>
                <div className={clsx('flex justify-between text-sm font-bold', balance > 0 ? 'text-red-400' : 'text-emerald-400')}>
                  <span>Balance Due</span>
                  <span>₹{Math.round(balance).toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Payment */}
              <div className="border-t border-[#30363d] pt-4">
                <h4 className="text-xs font-semibold text-slate-500 uppercase mb-3">Collect Payment</h4>
                <div className="space-y-2">
                  <select className="pms-select text-xs" value={paymentMethod} onChange={e => setPaymentMethod(e.target.value)}>
                    <option value="CASH">Cash</option>
                    <option value="CREDIT_CARD">Credit Card</option>
                    <option value="UPI">UPI</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                  </select>
                  <div className="flex gap-2">
                    <input type="number" placeholder="Amount" className="pms-input text-xs flex-1" value={paymentAmount} onChange={e => setPaymentAmount(e.target.value)} />
                    <button onClick={handlePayment} className="btn-success text-xs px-3 whitespace-nowrap">Pay</button>
                  </div>
                  <button onClick={() => setPaymentAmount(String(Math.round(balance)))} className="text-xs text-brand-400 hover:text-brand-300">Use balance amount</button>
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-[#30363d]">
              <button onClick={() => { toast.success('Folio closed and invoice generated!'); onClose() }} className="btn-primary w-full text-xs">
                Close Folio & Generate Invoice
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function BillingPage() {
  const [folios] = useState(demoFolios)
  const [selectedFolio, setSelectedFolio] = useState<Folio | null>(null)
  const [filter, setFilter] = useState('ALL')

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Billing & Folio</h1>
          <p className="page-subtitle">{folios.length} active folios • Click any row to manage</p>
        </div>
        <button onClick={() => toast.success('New folio created!')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />New Folio</button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: 'Outstanding Balance', value: '₹2,34,580', icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-500/10' },
          { label: "Today's Collections", value: '₹1,87,400', icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
          { label: 'Open Folios', value: folios.filter(f => f.status === 'OPEN').length.toString(), icon: Receipt, color: 'text-blue-400', bg: 'bg-blue-500/10' },
        ].map(s => (
          <div key={s.label} className="pms-card p-5 flex items-center gap-4">
            <div className={clsx('kpi-icon', s.bg)}><s.icon className={clsx('w-5 h-5', s.color)} /></div>
            <div>
              <div className="text-xs text-slate-500">{s.label}</div>
              <div className={clsx('text-2xl font-bold mt-0.5', s.color)}>{s.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Folios Table */}
      <div className="pms-card overflow-hidden">
        <div className="px-5 py-4 border-b border-[#30363d] flex items-center gap-3">
          {['ALL', 'OPEN', 'CLOSED'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={clsx('text-xs px-3 py-1.5 rounded-lg font-medium transition-all', filter === f ? 'bg-brand-600/20 text-brand-300 border border-brand-500/50' : 'text-slate-400 hover:text-white')}>
              {f} ({f === 'ALL' ? folios.length : folios.filter(fo => fo.status === f).length})
            </button>
          ))}
        </div>
        <div className="overflow-x-auto">
          <table className="pms-table">
            <thead>
              <tr>
                <th>Folio #</th>
                <th>Guest</th>
                <th>Room</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Grand Total</th>
                <th>Paid</th>
                <th>Balance</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {folios.filter(f => filter === 'ALL' || f.status === filter).map(folio => {
                const subtotal = folio.charges.reduce((s, c) => s + c.amount, 0)
                const tax = folio.charges.reduce((s, c) => s + (c.amount * c.taxRate / 100), 0)
                const total = subtotal + tax
                const balance = total - folio.paidAmount
                return (
                  <tr key={folio.id} className="border-b border-[#30363d]/50 hover:bg-white/[0.02] cursor-pointer" onClick={() => setSelectedFolio(folio)}>
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{folio.folioNumber}</td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white text-sm">{folio.guestName}</div>
                      <div className="text-xs text-slate-500">{folio.reservationNumber}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-300">#{folio.roomNumber}</td>
                    <td className="px-4 py-3 text-sm text-slate-300">{folio.checkIn}</td>
                    <td className="px-4 py-3 text-sm text-slate-300">{folio.checkOut}</td>
                    <td className="px-4 py-3 text-sm font-semibold text-white">₹{Math.round(total).toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-sm text-emerald-400">₹{folio.paidAmount.toLocaleString('en-IN')}</td>
                    <td className="px-4 py-3 text-sm"><span className={balance > 0 ? 'text-red-400 font-semibold' : 'text-emerald-400'}>₹{Math.round(balance).toLocaleString('en-IN')}</span></td>
                    <td className="px-4 py-3"><span className={clsx('badge', folio.status === 'OPEN' ? 'badge-confirmed' : 'badge-checked-out')}>{folio.status}</span></td>
                    <td className="px-4 py-3"><button className="text-xs text-brand-400 hover:text-brand-300">Manage →</button></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedFolio && <FolioDetail folio={selectedFolio} onClose={() => setSelectedFolio(null)} />}
    </div>
  )
}

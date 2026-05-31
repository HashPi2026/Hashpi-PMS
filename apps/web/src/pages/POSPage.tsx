import { useState } from 'react'
import { ShoppingCart, Plus, Receipt, CreditCard } from 'lucide-react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

const outlets = [
  { id: 'rest', name: 'The Grand Restaurant', type: 'RESTAURANT', icon: '🍽️', orders: 12, revenue: 45200 },
  { id: 'spa', name: 'Serenity Spa', type: 'SPA', icon: '💆', orders: 5, revenue: 28900 },
  { id: 'bar', name: 'Sunset Bar', type: 'BAR', icon: '🍸', orders: 8, revenue: 18400 },
  { id: 'roomsvc', name: 'Room Service', type: 'ROOM_SERVICE', icon: '🛎️', orders: 15, revenue: 22100 },
]

export default function POSPage() {
  const [activeOutlet, setActiveOutlet] = useState(outlets[0])
  const [order, setOrder] = useState<{ name: string; price: number; qty: number }[]>([])

  const menuItems = [
    { name: 'Club Sandwich', price: 450 }, { name: 'Veg Biryani', price: 380 },
    { name: 'Butter Chicken', price: 520 }, { name: 'Fresh Lime Soda', price: 120 },
    { name: 'Cold Coffee', price: 180 }, { name: 'Pasta Arrabiata', price: 420 },
  ]

  const total = order.reduce((s, i) => s + i.price * i.qty, 0)

  const addItem = (item: { name: string; price: number }) => {
    setOrder(prev => {
      const ex = prev.find(i => i.name === item.name)
      if (ex) return prev.map(i => i.name === item.name ? { ...i, qty: i.qty + 1 } : i)
      return [...prev, { ...item, qty: 1 }]
    })
  }

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <h1 className="page-title">POS Integration</h1>
        <button onClick={() => toast.success('New order created!')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />New Order</button>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {outlets.map(o => (
          <button key={o.id} onClick={() => setActiveOutlet(o)}
            className={clsx('pms-card p-4 text-left transition-all hover:border-brand-500/30', activeOutlet.id === o.id && 'border-brand-500/50 bg-brand-600/5')}>
            <div className="text-2xl mb-2">{o.icon}</div>
            <div className="font-semibold text-white text-sm">{o.name}</div>
            <div className="text-xs text-slate-500 mt-1">{o.orders} orders • ₹{(o.revenue/1000).toFixed(0)}k</div>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-5">
        <div className="col-span-2 pms-card p-5">
          <h3 className="text-sm font-semibold text-white mb-4">{activeOutlet.name} — Menu</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {menuItems.map(item => (
              <button key={item.name} onClick={() => addItem(item)}
                className="pms-card p-3 text-left hover:border-brand-500/50 transition-all active:scale-95">
                <div className="text-sm font-semibold text-white">{item.name}</div>
                <div className="text-emerald-400 font-bold mt-1">₹{item.price}</div>
              </button>
            ))}
          </div>
        </div>
        <div className="pms-card p-5 flex flex-col">
          <h3 className="text-sm font-semibold text-white mb-4">Current Order</h3>
          <div className="flex-1 space-y-2 min-h-32">
            {order.map(item => (
              <div key={item.name} className="flex justify-between text-sm">
                <span className="text-slate-300">{item.name} x{item.qty}</span>
                <span className="text-white font-semibold">₹{item.price * item.qty}</span>
              </div>
            ))}
            {order.length === 0 && <p className="text-slate-600 text-xs text-center pt-4">No items added</p>}
          </div>
          <div className="border-t border-[#30363d] pt-4 mt-4 space-y-3">
            <div className="flex justify-between font-bold text-white">
              <span>Total</span>
              <span className="text-brand-400">₹{total.toLocaleString('en-IN')}</span>
            </div>
            <button onClick={() => { toast.success('Charge posted to room folio!'); setOrder([]) }} className="btn-primary w-full flex items-center justify-center gap-2 text-xs"><Receipt className="w-4 h-4" />Post to Room Folio</button>
            <button onClick={() => { toast.success('Payment received!'); setOrder([]) }} className="btn-success w-full flex items-center justify-center gap-2 text-xs"><CreditCard className="w-4 h-4" />Collect Payment</button>
          </div>
        </div>
      </div>
    </div>
  )
}

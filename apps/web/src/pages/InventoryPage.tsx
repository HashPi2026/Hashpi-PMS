import { useState } from 'react'
import { Package, Plus, AlertTriangle, TrendingDown, ShoppingCart } from 'lucide-react'
import toast from 'react-hot-toast'

const inventoryItems = [
  { id: 'i1', name: 'Bath Towels', category: 'Linen', unit: 'PCS', current: 450, min: 200, max: 600, cost: 350 },
  { id: 'i2', name: 'Shampoo Bottles', category: 'Amenities', unit: 'PCS', current: 120, min: 200, max: 500, cost: 45 },
  { id: 'i3', name: 'Mineral Water (1L)', category: 'F&B', unit: 'CASES', current: 85, min: 50, max: 200, cost: 480 },
  { id: 'i4', name: 'Coffee Pods', category: 'F&B', unit: 'BOX', current: 32, min: 20, max: 100, cost: 850 },
  { id: 'i5', name: 'Bed Sheets (King)', category: 'Linen', unit: 'PCS', current: 180, min: 100, max: 300, cost: 1200 },
  { id: 'i6', name: 'Toilet Paper Rolls', category: 'Amenities', unit: 'PCS', current: 340, min: 300, max: 600, cost: 25 },
]

export default function InventoryPage() {
  const lowStock = inventoryItems.filter(i => i.current < i.min)
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Inventory Management</h1>
          <p className="page-subtitle">{inventoryItems.length} items • {lowStock.length} low stock alerts</p>
        </div>
        <button onClick={() => toast.success('New PO created!')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />New Purchase Order</button>
      </div>
      {lowStock.length > 0 && (
        <div className="flex items-center gap-2 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
          <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0" />
          <span className="text-sm text-red-300">⚠️ {lowStock.length} items are below minimum stock level: {lowStock.map(i => i.name).join(', ')}</span>
        </div>
      )}
      <div className="pms-card overflow-hidden">
        <table className="pms-table">
          <thead><tr><th>Item</th><th>Category</th><th>Unit</th><th>Current Stock</th><th>Min</th><th>Max</th><th>Unit Cost</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {inventoryItems.map(item => {
              const isLow = item.current < item.min
              const pct = Math.min((item.current / item.max) * 100, 100)
              return (
                <tr key={item.id} className="border-b border-[#30363d]/50">
                  <td className="px-4 py-3 font-semibold text-white">{item.name}</td>
                  <td className="px-4 py-3 text-sm text-slate-400">{item.category}</td>
                  <td className="px-4 py-3 text-sm text-slate-400">{item.unit}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${isLow ? 'text-red-400' : 'text-white'}`}>{item.current}</span>
                      <div className="w-16 h-1.5 bg-[#21262d] rounded-full"><div className={`h-full rounded-full ${isLow ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${pct}%` }} /></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-slate-500">{item.min}</td>
                  <td className="px-4 py-3 text-sm text-slate-500">{item.max}</td>
                  <td className="px-4 py-3 text-sm text-slate-300">₹{item.cost}</td>
                  <td className="px-4 py-3">{isLow ? <span className="badge bg-red-500/20 text-red-400 border border-red-500/30">Low Stock</span> : <span className="badge bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">OK</span>}</td>
                  <td className="px-4 py-3"><button onClick={() => toast.success(`Reorder for ${item.name} placed!`)} className="text-xs text-brand-400 hover:text-brand-300">{isLow ? '⚡ Reorder' : 'Reorder'}</button></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

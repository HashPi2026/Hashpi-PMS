import { useState } from 'react'
import { useSelector } from 'react-redux'
import { RootState } from '../store'
import { getPriceSuggestion } from '../services/gemini'
import {
  Tag, Plus, Edit2, Zap, Lock, Globe, ChevronDown, ChevronUp,
  Calendar, DollarSign, TrendingUp, Info, CheckCircle2, X,
  BarChart3, Sliders, AlertTriangle, Star, RefreshCw
} from 'lucide-react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

interface RatePlan {
  id: string
  name: string
  code: string
  mealPlan: string
  isRefundable: boolean
  minStay: number
  isPublic: boolean
  isCorporate: boolean
  isOTA: boolean
  isActive: boolean
  prices: Record<string, { single: number; double: number; triple: number }>
  dynamicPrices?: Record<string, Record<string, number>>
}

const roomTypes = ['Standard Room', 'Deluxe Room', 'Executive Room', 'Deluxe Suite', 'Presidential Suite']
const mealPlans = [
  { code: 'EP', label: 'EP – Room Only' },
  { code: 'CP', label: 'CP – Bed & Breakfast' },
  { code: 'MAP', label: 'MAP – Half Board' },
  { code: 'AP', label: 'AP – Full Board' },
]

const staticRatePlans: RatePlan[] = [
  {
    id: 'rp_001', name: 'Standard Rate', code: 'STD', mealPlan: 'EP',
    isRefundable: true, minStay: 1, isPublic: true, isCorporate: false, isOTA: false, isActive: true,
    prices: {
      'Standard Room':    { single: 3500,  double: 4000,  triple: 4500 },
      'Deluxe Room':      { single: 5500,  double: 6000,  triple: 6500 },
      'Executive Room':   { single: 8000,  double: 8500,  triple: 0 },
      'Deluxe Suite':     { single: 12000, double: 13000, triple: 0 },
      'Presidential Suite': { single: 25000, double: 25000, triple: 0 },
    },
  },
  {
    id: 'rp_002', name: 'Bed & Breakfast', code: 'CP', mealPlan: 'CP',
    isRefundable: true, minStay: 1, isPublic: true, isCorporate: false, isOTA: false, isActive: true,
    prices: {
      'Standard Room':    { single: 4200,  double: 4700,  triple: 5200 },
      'Deluxe Room':      { single: 6200,  double: 6700,  triple: 7200 },
      'Executive Room':   { single: 9000,  double: 9500,  triple: 0 },
      'Deluxe Suite':     { single: 13500, double: 14500, triple: 0 },
      'Presidential Suite': { single: 27000, double: 27000, triple: 0 },
    },
  },
  {
    id: 'rp_003', name: 'Corporate Rate', code: 'CORP', mealPlan: 'EP',
    isRefundable: true, minStay: 1, isPublic: false, isCorporate: true, isOTA: false, isActive: true,
    prices: {
      'Standard Room':    { single: 3000,  double: 3500,  triple: 4000 },
      'Deluxe Room':      { single: 4800,  double: 5200,  triple: 5700 },
      'Executive Room':   { single: 7000,  double: 7500,  triple: 0 },
      'Deluxe Suite':     { single: 10500, double: 11500, triple: 0 },
      'Presidential Suite': { single: 22000, double: 22000, triple: 0 },
    },
  },
]

// Dynamic pricing data (for USA properties) — prices change per date
const dynamicRatePlans: RatePlan[] = [
  {
    id: 'rp_d01', name: 'Flexible Rate', code: 'FLEX', mealPlan: 'EP',
    isRefundable: true, minStay: 1, isPublic: true, isCorporate: false, isOTA: false, isActive: true,
    prices: {
      'Standard Room':  { single: 120, double: 145, triple: 165 },
      'Deluxe Room':    { single: 185, double: 210, triple: 235 },
      'Executive Room': { single: 265, double: 290, triple: 0 },
      'Deluxe Suite':   { single: 420, double: 445, triple: 0 },
      'Presidential Suite': { single: 850, double: 850, triple: 0 },
    },
    dynamicPrices: generateDynamicPrices(),
  },
]

function generateDynamicPrices() {
  const prices: Record<string, Record<string, number>> = {}
  const types = ['Standard Room', 'Deluxe Room', 'Executive Room', 'Deluxe Suite']
  const basePrices: Record<string, number> = { 'Standard Room': 120, 'Deluxe Room': 185, 'Executive Room': 265, 'Deluxe Suite': 420 }
  for (let i = 0; i < 30; i++) {
    const d = new Date(Date.now() + i * 86400000)
    const dateKey = d.toISOString().split('T')[0]
    prices[dateKey] = {}
    const isWeekend = d.getDay() === 0 || d.getDay() === 6
    const demand = 0.8 + Math.random() * 0.7 + (isWeekend ? 0.3 : 0)
    types.forEach(t => {
      prices[dateKey][t] = Math.round(basePrices[t] * demand / 5) * 5
    })
  }
  return prices
}

function StaticPricingTable({ plan, currency }: { plan: RatePlan; currency: string }) {
  const [editing, setEditing] = useState<string | null>(null)
  const [prices, setPrices] = useState(plan.prices)

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[#30363d]">
            <th className="px-4 py-2.5 text-left text-xs font-semibold text-slate-500">Room Type</th>
            <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-500">Single ({currency})</th>
            <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-500">Double ({currency})</th>
            <th className="px-4 py-2.5 text-center text-xs font-semibold text-slate-500">Triple ({currency})</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(prices).map(([rt, p]) => (
            <tr key={rt} className="border-b border-[#30363d]/50 hover:bg-white/[0.02]">
              <td className="px-4 py-3 text-white font-medium">{rt}</td>
              {['single', 'double', 'triple'].map(occ => (
                <td key={occ} className="px-4 py-3 text-center">
                  {p[occ as keyof typeof p] > 0 ? (
                    <div className="flex items-center justify-center gap-1">
                      <span className="text-slate-400 text-xs">{currency}</span>
                      <input
                        type="number"
                        value={p[occ as keyof typeof p]}
                        onChange={e => setPrices(prev => ({
                          ...prev,
                          [rt]: { ...prev[rt], [occ]: +e.target.value }
                        }))}
                        className="w-24 bg-[#0d1117] border border-[#30363d] rounded-lg px-2 py-1 text-center text-white text-sm font-semibold focus:border-brand-500 outline-none"
                      />
                    </div>
                  ) : <span className="text-slate-600">—</span>}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <div className="px-4 py-3 border-t border-[#30363d] flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-emerald-400">
          <Lock className="w-3 h-3" />
          <span>Static Pricing — prices are fixed, not date-dependent</span>
        </div>
        <button onClick={() => toast.success('Prices saved!')} className="btn-primary text-xs py-2 px-4">Save Prices</button>
      </div>
    </div>
  )
}

function DynamicPricingTable({ plan, currency }: { plan: RatePlan; currency: string }) {
  const today = new Date()
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(today)
    d.setDate(d.getDate() + i)
    return d.toISOString().split('T')[0]
  })
  const types = Object.keys(plan.prices)

  const [localPrices, setLocalPrices] = useState<Record<string, Record<string, number>>>(plan.dynamicPrices || {})
  const [loadingAI, setLoadingAI] = useState(false)

  const handleAISuggest = async () => {
    setLoadingAI(true)
    try {
      console.log("--- AI DYNAMIC PRICING DEBUG ---")
      console.log("1. API Key Loaded in Env?", import.meta.env.VITE_GEMINI_API_KEY ? "YES" : "NO")
      
      const targetDate = dates[0]
      const targetRoom = types[0]
      const currentPrice = plan.prices[targetRoom]?.single || 0

      const requestParams = {
        roomType: targetRoom,
        date: targetDate,
        currentOccupancy: 85,
        daysInAdvance: 0,
        currentPrice,
        currency
      }
      console.log("2. Sending Request to Gemini:", requestParams)

      const responseText = await getPriceSuggestion(requestParams)
      console.log("3. Raw Gemini Response:", responseText)

      if (responseText === 'No response') {
        throw new Error("Gemini returned 'No response'. Check your quota or prompt.");
      }

      let aiData
      try {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/)
        const jsonStr = jsonMatch ? jsonMatch[0] : responseText
        aiData = JSON.parse(jsonStr)
      } catch (err) {
        console.error("5. Error parsing JSON:", err, responseText)
        toast.error("AI returned invalid data format")
        setLoadingAI(false)
        return
      }

      console.log("4. Parsed AI Suggestion:", aiData)
      alert(`AI Suggested Price for ${targetRoom} on ${targetDate}:\n${currency}${aiData.suggestedPrice}\n\nReason: ${aiData.reason}`)

      // 6 & 7. Update local state to reflect the new price in the grid
      setLocalPrices(prev => ({
        ...prev,
        [targetDate]: {
          ...prev[targetDate],
          [targetRoom]: aiData.suggestedPrice
        }
      }))
      console.log("6. State Updated. Check the grid for changes!")
      toast.success('AI price applied to grid!')
    } catch (error: any) {
      console.error("5. Gemini API Error:", error)
      toast.error(`AI Error: ${error.message}`)
      alert(`Gemini API Error!\nMessage: ${error.message}\nCheck console for details.`)
    }
    setLoadingAI(false)
  }

  const getPrice = (date: string, type: string) => {
    return localPrices[date]?.[type] || plan.prices[type]?.single || 0
  }
  const getDemand = (date: string) => {
    const d = new Date(date)
    const isWeekend = d.getDay() === 0 || d.getDay() === 6
    return isWeekend ? 'HIGH' : Math.random() > 0.5 ? 'MEDIUM' : 'LOW'
  }
  const demandColor: Record<string, string> = {
    HIGH: 'text-red-400', MEDIUM: 'text-yellow-400', LOW: 'text-emerald-400'
  }

  return (
    <div className="overflow-x-auto">
      <div className="mb-3 flex items-center gap-2 px-4 pt-3">
        <div className="flex items-center gap-2 text-xs text-purple-400 bg-purple-500/10 border border-purple-500/30 px-3 py-1.5 rounded-lg">
          <Zap className="w-3.5 h-3.5" />
          <span>Dynamic Pricing — prices change daily based on demand & occupancy</span>
        </div>
        <button onClick={handleAISuggest} disabled={loadingAI} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5">
          {loadingAI ? <span className="animate-spin text-lg leading-none">⟳</span> : <Sliders className="w-3 h-3" />}
          {loadingAI ? "Asking AI..." : "AI Suggest"}
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-[#30363d]">
              <th className="px-3 py-2 text-left text-slate-500 sticky left-0 bg-[#161b22] min-w-[140px]">Room Type</th>
              {dates.map(d => {
                const date = new Date(d)
                const isWeekend = date.getDay() === 0 || date.getDay() === 6
                return (
                  <th key={d} className={clsx('px-2 py-2 text-center min-w-[80px] text-slate-500', isWeekend && 'text-purple-400')}>
                    <div>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][date.getDay()]}</div>
                    <div className="text-[10px]">{date.getDate()}/{date.getMonth()+1}</div>
                    <div className={clsx('text-[9px] font-bold', demandColor[getDemand(d)])}>{getDemand(d)}</div>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody>
            {types.slice(0, 4).map(rt => (
              <tr key={rt} className="border-b border-[#30363d]/50">
                <td className="px-3 py-2.5 text-white font-medium sticky left-0 bg-[#161b22]">{rt}</td>
                {dates.map(d => {
                  const price = getPrice(d, rt)
                  const demand = getDemand(d)
                  const basePrice = plan.prices[rt]?.single || 0
                  const isHigh = price > basePrice * 1.2
                  const isLow = price < basePrice * 0.9
                  return (
                    <td key={d} className="px-2 py-2.5 text-center">
                      <input
                        type="number"
                        value={price}
                        onChange={(e) => {
                          setLocalPrices(prev => ({
                            ...prev,
                            [d]: { ...prev[d], [rt]: Number(e.target.value) }
                          }))
                        }}
                        className={clsx(
                          'w-16 bg-[#0d1117] border rounded px-1 py-0.5 text-center text-xs font-semibold outline-none focus:border-brand-500',
                          isHigh ? 'border-red-500/50 text-red-400' : isLow ? 'border-emerald-500/50 text-emerald-400' : 'border-[#30363d] text-white'
                        )}
                      />
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t border-[#30363d] flex items-center justify-between">
        <div className="flex items-center gap-4 text-[10px]">
          <span className="flex items-center gap-1 text-red-400"><span className="w-3 h-3 bg-red-500/20 border border-red-500/50 rounded inline-block" />Above base price</span>
          <span className="flex items-center gap-1 text-emerald-400"><span className="w-3 h-3 bg-emerald-500/20 border border-emerald-500/50 rounded inline-block" />Below base price</span>
        </div>
        <button onClick={() => toast.success('Dynamic prices saved!')} className="btn-primary text-xs py-2 px-4">Save All Prices</button>
      </div>
    </div>
  )
}

function RatePlanCard({ plan, isExpanded, onToggle, pricingModel, currency }: {
  plan: RatePlan; isExpanded: boolean; onToggle: () => void
  pricingModel: 'STATIC' | 'DYNAMIC'; currency: string
}) {
  return (
    <div className={clsx('pms-card overflow-hidden transition-all', isExpanded ? 'border-brand-500/30' : '')}>
      <div className="flex items-center gap-4 p-4 cursor-pointer" onClick={onToggle}>
        <div className="w-10 h-10 rounded-xl bg-gradient-brand flex items-center justify-center flex-shrink-0">
          <Tag className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-semibold text-white">{plan.name}</h3>
            <span className="text-[10px] font-bold text-slate-400 bg-[#21262d] px-2 py-0.5 rounded">{plan.code}</span>
            <span className="text-[10px] font-bold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">{plan.mealPlan}</span>
            {plan.isCorporate && <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">Corporate</span>}
            {plan.isOTA && <span className="text-[10px] font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded">OTA</span>}
            {!plan.isRefundable && <span className="text-[10px] font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded">Non-Refundable</span>}
          </div>
          <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
            <span>Min Stay: {plan.minStay}N</span>
            {plan.isPublic ? <span className="text-emerald-400">Public</span> : <span className="text-slate-500">Private</span>}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={clsx(
            'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold',
            pricingModel === 'STATIC'
              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
              : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
          )}>
            {pricingModel === 'STATIC' ? <Lock className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
            {pricingModel}
          </div>
          <div className={clsx('w-2 h-2 rounded-full', plan.isActive ? 'bg-emerald-400' : 'bg-slate-600')} />
          {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </div>
      {isExpanded && (
        <div className="border-t border-[#30363d] animate-fade-in">
          {pricingModel === 'STATIC'
            ? <StaticPricingTable plan={plan} currency={currency} />
            : <DynamicPricingTable plan={plan} currency={currency} />
          }
        </div>
      )}
    </div>
  )
}

export default function RatePlansPage() {
  const { currentProperty } = useSelector((s: RootState) => s.property)
  const pricingModel = currentProperty?.pricingModel || 'STATIC'
  const currency = currentProperty?.currency === 'USD' ? '$' : currentProperty?.currency === 'CAD' ? 'C$' : '₹'
  const plans = pricingModel === 'DYNAMIC' ? dynamicRatePlans : staticRatePlans
  const [expanded, setExpanded] = useState<string | null>(plans[0]?.id || null)

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Rate Plans</h1>
          <p className="page-subtitle">{currentProperty?.name} • {pricingModel} Pricing Mode</p>
        </div>
        <button onClick={() => toast.success('New Rate Plan dialog coming!')} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />New Rate Plan
        </button>
      </div>

      {/* Pricing Model Banner */}
      <div className={clsx(
        'flex items-start gap-4 p-5 rounded-xl border',
        pricingModel === 'STATIC'
          ? 'bg-emerald-500/5 border-emerald-500/30'
          : 'bg-purple-500/5 border-purple-500/30'
      )}>
        <div className={clsx('w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
          pricingModel === 'STATIC' ? 'bg-emerald-500/20' : 'bg-purple-500/20'
        )}>
          {pricingModel === 'STATIC' ? <Lock className="w-6 h-6 text-emerald-400" /> : <Zap className="w-6 h-6 text-purple-400" />}
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h3 className={clsx('font-semibold', pricingModel === 'STATIC' ? 'text-emerald-400' : 'text-purple-400')}>
              {pricingModel === 'STATIC' ? '🇮🇳 Static Pricing Mode (India)' : '🇺🇸 Dynamic Pricing Mode (USA / Canada)'}
            </h3>
          </div>
          <p className="text-sm text-slate-400">
            {pricingModel === 'STATIC'
              ? 'Prices are fixed per room type and rate plan. They do not change on a daily basis. Ideal for Indian hotels where seasonal rates are pre-negotiated. Rates can be updated seasonally from this page.'
              : 'Prices change dynamically per date based on demand, occupancy forecast, and market conditions. The AI engine suggests optimal prices. Weekends and high-demand dates are automatically priced higher.'
            }
          </p>
          {pricingModel === 'DYNAMIC' && (
            <div className="flex items-center gap-4 mt-3 text-xs">
              <span className="text-slate-400">Price factors: <span className="text-purple-400">Demand Score</span>, <span className="text-purple-400">Occupancy</span>, <span className="text-purple-400">Lead Time</span>, <span className="text-purple-400">Competitor Rates</span></span>
            </div>
          )}
        </div>
        <div className="ml-auto text-xs text-slate-500 flex-shrink-0">
          Property: {currentProperty?.city}, {currentProperty?.country}
        </div>
      </div>

      {/* AI Revenue Summary (Dynamic mode only) */}
      {pricingModel === 'DYNAMIC' && (
        <div className="grid grid-cols-4 gap-3">
          {[
            { label: 'Avg Rate (Next 7d)', value: '$198', change: '+8.2%', icon: DollarSign, color: 'text-blue-400' },
            { label: 'RevPAR Forecast', value: '$156', change: '+5.1%', icon: BarChart3, color: 'text-emerald-400' },
            { label: 'Demand Score', value: '78/100', change: 'HIGH', icon: TrendingUp, color: 'text-purple-400' },
            { label: 'AI Suggestions', value: '12 dates', change: 'Pending', icon: Sliders, color: 'text-yellow-400' },
          ].map(s => (
            <div key={s.label} className="pms-card p-4">
              <div className="flex items-center gap-2 mb-2">
                <s.icon className={clsx('w-4 h-4', s.color)} />
                <span className="text-xs text-slate-500">{s.label}</span>
              </div>
              <div className="text-xl font-bold text-white">{s.value}</div>
              <div className="text-xs text-slate-500 mt-0.5">{s.change}</div>
            </div>
          ))}
        </div>
      )}

      {/* Rate Plans */}
      <div className="space-y-3">
        {plans.map(plan => (
          <RatePlanCard
            key={plan.id}
            plan={plan}
            isExpanded={expanded === plan.id}
            onToggle={() => setExpanded(expanded === plan.id ? null : plan.id)}
            pricingModel={pricingModel}
            currency={currency}
          />
        ))}
      </div>

      {/* Property Switch Hint */}
      <div className="flex items-center gap-2 p-4 bg-[#161b22] border border-[#30363d] rounded-xl text-xs text-slate-500">
        <Info className="w-4 h-4 text-slate-400 flex-shrink-0" />
        <span>
          Pricing mode is set per property. Switch between <strong className="text-emerald-400">India properties (STATIC)</strong> and{' '}
          <strong className="text-purple-400">USA/Canada properties (DYNAMIC)</strong> using the property selector in the sidebar.
        </span>
      </div>
    </div>
  )
}

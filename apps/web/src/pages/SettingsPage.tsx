import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { switchProperty, updateProperty } from '../store/slices/propertySlice'
import { Settings, Building2, Lock, Zap, Save, Globe2, Clock, CreditCard, Mail } from 'lucide-react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const dispatch = useDispatch()
  const { currentProperty, properties } = useSelector((s: RootState) => s.property)
  const [pricingModel, setPricingModel] = useState(currentProperty?.pricingModel || 'STATIC')
  const [tab, setTab] = useState('general')

  const tabs = [
    { id: 'general', label: 'General' },
    { id: 'pricing', label: 'Pricing' },
    { id: 'tax', label: 'Tax & GST' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'security', label: 'Security' },
  ]

  const handleSavePricing = () => {
    dispatch(updateProperty({ pricingModel }))
    toast.success(`Pricing model updated to ${pricingModel}!`)
  }

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Settings</h1>
          <p className="page-subtitle">{currentProperty?.name} — Property Configuration</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Tab Sidebar */}
        <div className="pms-card p-3 space-y-1 h-fit">
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={clsx('w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all',
                tab === t.id ? 'bg-brand-600/20 text-brand-300 border border-brand-500/30 font-medium' : 'text-slate-400 hover:text-white hover:bg-white/5')}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Settings Content */}
        <div className="lg:col-span-3 space-y-4">
          {tab === 'general' && (
            <div className="pms-card p-6 space-y-5">
              <h2 className="text-base font-semibold text-white">General Settings</h2>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="pms-label">Property Name</label><input className="pms-input" defaultValue={currentProperty?.name} /></div>
                <div><label className="pms-label">Property Code</label><input className="pms-input" defaultValue={currentProperty?.code} /></div>
                <div><label className="pms-label">Property Type</label>
                  <select className="pms-select" defaultValue={currentProperty?.propertyType}>
                    {['HOTEL','RESORT','HOSTEL','SERVICE_APARTMENT','VACATION_RENTAL'].map(t => <option key={t}>{t.replace(/_/g,' ')}</option>)}
                  </select>
                </div>
                <div><label className="pms-label">Star Rating</label>
                  <select className="pms-select" defaultValue={currentProperty?.starRating}>
                    {[1,2,3,4,5,6,7].map(n => <option key={n}>{n} Star</option>)}
                  </select>
                </div>
                <div><label className="pms-label">Country</label><input className="pms-input" defaultValue={currentProperty?.country} /></div>
                <div><label className="pms-label">Currency</label><input className="pms-input" defaultValue={currentProperty?.currency} /></div>
                <div><label className="pms-label">Check-In Time</label><input type="time" className="pms-input" defaultValue="14:00" /></div>
                <div><label className="pms-label">Check-Out Time</label><input type="time" className="pms-input" defaultValue="11:00" /></div>
              </div>
              <button onClick={() => toast.success('Settings saved!')} className="btn-primary">Save Settings</button>
            </div>
          )}

          {tab === 'pricing' && (
            <div className="space-y-4">
              <div className="pms-card p-6">
                <h2 className="text-base font-semibold text-white mb-2">Pricing Model</h2>
                <p className="text-sm text-slate-500 mb-5">Select how room prices are managed for this property</p>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  {/* STATIC Option */}
                  <button onClick={() => setPricingModel('STATIC')}
                    className={clsx('p-5 rounded-xl border-2 text-left transition-all', pricingModel === 'STATIC' ? 'border-emerald-500 bg-emerald-500/10' : 'border-[#30363d] hover:border-emerald-500/50')}>
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center mb-3">
                      <Lock className="w-5 h-5 text-emerald-400" />
                    </div>
                    <h3 className="font-semibold text-white mb-1">🇮🇳 Static Pricing</h3>
                    <p className="text-xs text-slate-400">Fixed prices per room type & season. Prices do not change on a daily basis. Ideal for Indian hotels with pre-negotiated seasonal rates.</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {['India','Fixed Prices','Seasonal Rates','GST Ready'].map(t => (
                        <span key={t} className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full">{t}</span>
                      ))}
                    </div>
                  </button>
                  {/* DYNAMIC Option */}
                  <button onClick={() => setPricingModel('DYNAMIC')}
                    className={clsx('p-5 rounded-xl border-2 text-left transition-all', pricingModel === 'DYNAMIC' ? 'border-purple-500 bg-purple-500/10' : 'border-[#30363d] hover:border-purple-500/50')}>
                    <div className="w-10 h-10 rounded-xl bg-purple-500/20 flex items-center justify-center mb-3">
                      <Zap className="w-5 h-5 text-purple-400" />
                    </div>
                    <h3 className="font-semibold text-white mb-1">🇺🇸 Dynamic Pricing</h3>
                    <p className="text-xs text-slate-400">Prices change daily based on demand, occupancy & market conditions. AI recommends optimal prices. Perfect for USA/Canada/International properties.</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {['USA/Canada','Daily Rates','AI Pricing','Yield Mgmt'].map(t => (
                        <span key={t} className="text-[10px] bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-full">{t}</span>
                      ))}
                    </div>
                  </button>
                </div>
                <button onClick={handleSavePricing} className="btn-primary flex items-center gap-2"><Save className="w-4 h-4" />Save Pricing Model</button>
              </div>

              {/* Per-property summary */}
              <div className="pms-card p-5">
                <h3 className="text-sm font-semibold text-white mb-4">All Properties — Pricing Configuration</h3>
                <div className="space-y-2">
                  {properties.map(p => (
                    <div key={p.id} className="flex items-center justify-between p-3 bg-[#0d1117] rounded-xl border border-[#30363d]">
                      <div className="flex items-center gap-3">
                        <Building2 className="w-4 h-4 text-slate-500" />
                        <div>
                          <div className="text-sm font-medium text-white">{p.name}</div>
                          <div className="text-xs text-slate-500">{p.city}, {p.country}</div>
                        </div>
                      </div>
                      <span className={clsx('text-xs font-bold px-2.5 py-1 rounded-full border',
                        p.pricingModel === 'STATIC'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                          : 'bg-purple-500/10 text-purple-400 border-purple-500/30')}>
                        {p.pricingModel}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'tax' && (
            <div className="pms-card p-6 space-y-5">
              <h2 className="text-base font-semibold text-white">GST Configuration (India)</h2>
              <div className="space-y-3">
                {[
                  { label: 'Room below ₹1,000/night', rate: '0%' },
                  { label: 'Room ₹1,001 – ₹7,499/night', rate: '12%' },
                  { label: 'Room ₹7,500+/night', rate: '18%' },
                  { label: 'Restaurant / F&B', rate: '5%' },
                  { label: 'Spa & Wellness', rate: '18%' },
                  { label: 'Alcohol / Bar', rate: '28%' },
                ].map(r => (
                  <div key={r.label} className="flex items-center justify-between p-3 bg-[#0d1117] border border-[#30363d] rounded-lg">
                    <span className="text-sm text-slate-300">{r.label}</span>
                    <span className="text-sm font-bold text-yellow-400">{r.rate}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2">
                <label className="pms-label">GST Registration Number</label>
                <input className="pms-input" placeholder="27AABCU9603R1ZX" defaultValue="27AABCU9603R1ZX" />
              </div>
              <button onClick={() => toast.success('Tax settings saved!')} className="btn-primary">Save Tax Settings</button>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="pms-card p-6 space-y-4">
              <h2 className="text-base font-semibold text-white">Notification Settings</h2>
              {[
                { label: 'Email on new booking', enabled: true },
                { label: 'SMS on check-in', enabled: false },
                { label: 'WhatsApp booking confirmation', enabled: true },
                { label: 'Night audit alert', enabled: true },
                { label: 'Low inventory alert', enabled: true },
                { label: 'No-show notification', enabled: false },
              ].map(n => (
                <div key={n.label} className="flex items-center justify-between p-3 bg-[#0d1117] border border-[#30363d] rounded-lg">
                  <span className="text-sm text-slate-300">{n.label}</span>
                  <div className={clsx('w-10 h-6 rounded-full relative cursor-pointer transition-colors', n.enabled ? 'bg-brand-500' : 'bg-[#30363d]')}>
                    <div className={clsx('absolute top-1 w-4 h-4 rounded-full bg-white transition-all', n.enabled ? 'left-5' : 'left-1')} />
                  </div>
                </div>
              ))}
              <button onClick={() => toast.success('Notification settings saved!')} className="btn-primary">Save</button>
            </div>
          )}

          {tab === 'security' && (
            <div className="pms-card p-6 space-y-5">
              <h2 className="text-base font-semibold text-white">Security Settings</h2>
              {[
                { label: 'Two-Factor Authentication (MFA)', enabled: false },
                { label: 'Session Timeout (30 mins)', enabled: true },
                { label: 'Audit Log', enabled: true },
                { label: 'IP Whitelist', enabled: false },
                { label: 'GDPR Data Compliance', enabled: true },
                { label: 'PCI DSS Mode', enabled: true },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between p-3 bg-[#0d1117] border border-[#30363d] rounded-lg">
                  <span className="text-sm text-slate-300">{s.label}</span>
                  <div className={clsx('w-10 h-6 rounded-full relative cursor-pointer', s.enabled ? 'bg-brand-500' : 'bg-[#30363d]')}>
                    <div className={clsx('absolute top-1 w-4 h-4 rounded-full bg-white transition-all', s.enabled ? 'left-5' : 'left-1')} />
                  </div>
                </div>
              ))}
              <button onClick={() => toast.success('Security settings saved!')} className="btn-primary">Save Security Settings</button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

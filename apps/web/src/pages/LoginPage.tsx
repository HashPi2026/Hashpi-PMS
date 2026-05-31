import { useState } from 'react'
import { useDispatch } from 'react-redux'
import { setUser, setToken } from '../store/slices/authSlice'
import { Building2, Eye, EyeOff, Lock, Mail, Zap } from 'lucide-react'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const dispatch = useDispatch()
  const [email, setEmail] = useState('admin@hashpipms.com')
  const [password, setPassword] = useState('Demo@1234')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [role, setRole] = useState('GENERAL_MANAGER')

  const roles = [
    { id: 'GENERAL_MANAGER', label: 'General Manager', name: 'Rajesh Kumar' },
    { id: 'FRONT_DESK', label: 'Front Desk Agent', name: 'Sneha Sharma' },
    { id: 'REVENUE_MANAGER', label: 'Revenue Manager', name: 'Vikram Nair' },
    { id: 'HOUSEKEEPING', label: 'Housekeeping Supervisor', name: 'Rekha Patel' },
  ]

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    const selectedRole = roles.find(r => r.id === role)!
    dispatch(setToken('demo_token_hashpi_pms'))
    dispatch(setUser({
      id: 'usr_001', name: selectedRole.name, email, role,
      propertyId: 'prop_001',
    }))
    toast.success(`Welcome back, ${selectedRole.name}!`)
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-[#0d1117] flex">
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col w-1/2 bg-gradient-to-br from-brand-900 via-brand-800 to-[#0d1117] p-12 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }} />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-brand-600/20 blur-3xl" />
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-purple-600/20 blur-3xl" />

        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-16">
            <div className="w-12 h-12 rounded-2xl bg-gradient-brand flex items-center justify-center shadow-glow">
              <Building2 className="w-7 h-7 text-white" />
            </div>
            <div>
              <div className="text-2xl font-bold text-white">HashPI PMS</div>
              <div className="text-xs text-brand-300">Enterprise Edition v1.0</div>
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white leading-tight mb-4">
            The Complete<br />
            <span className="text-brand-300">Hotel Management</span><br />
            Platform
          </h1>
          <p className="text-brand-200 text-lg mb-12 leading-relaxed">
            One platform to manage your entire hotel chain — from Front Desk to Finance, Housekeeping to Revenue Management.
          </p>

          <div className="space-y-4">
            {[
              { icon: '🏨', title: 'Multi-Property Management', desc: 'Manage unlimited hotels from one dashboard' },
              { icon: '💰', title: 'Smart Revenue Engine', desc: 'Static (India) + Dynamic (USA/Canada) pricing' },
              { icon: '🤖', title: 'AI-Powered Insights', desc: 'Forecasting, upselling, sentiment analysis' },
              { icon: '📊', title: '100+ Reports', desc: 'Night audit, GST, occupancy, channel performance' },
            ].map(f => (
              <div key={f.title} className="flex items-start gap-3 p-4 bg-white/5 rounded-xl border border-white/10">
                <span className="text-2xl">{f.icon}</span>
                <div>
                  <div className="font-semibold text-white text-sm">{f.title}</div>
                  <div className="text-brand-300 text-xs">{f.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-8 lg:hidden">
            <div className="w-14 h-14 rounded-2xl bg-gradient-brand flex items-center justify-center mx-auto mb-4 shadow-glow">
              <Building2 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">HashPI PMS</h1>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Welcome back</h2>
            <p className="text-slate-400 text-sm mb-8">Sign in to your hotel management system</p>

            <form onSubmit={handleLogin} className="space-y-5">
              {/* Demo Role Selector */}
              <div className="p-4 bg-brand-600/10 border border-brand-500/30 rounded-xl mb-5">
                <div className="text-xs font-semibold text-brand-400 mb-3 flex items-center gap-1.5">
                  <Zap className="w-3 h-3" />DEMO — Select Role to Login As
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {roles.map(r => (
                    <button key={r.id} type="button" onClick={() => setRole(r.id)}
                      className={`text-left p-2.5 rounded-lg text-xs transition-all border ${role === r.id ? 'bg-brand-600/30 border-brand-500/50 text-brand-300' : 'border-[#30363d] text-slate-400 hover:border-slate-500'}`}>
                      <div className="font-semibold">{r.label}</div>
                      <div className="text-slate-500">{r.name}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="pms-label">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type="email" required className="pms-input pl-10" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@hotel.com" />
                </div>
              </div>

              <div>
                <label className="pms-label">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input type={showPass ? 'text' : 'password'} required className="pms-input pl-10 pr-10" value={password} onChange={e => setPassword(e.target.value)} />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white">
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base relative">
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </div>
                ) : 'Sign In'}
              </button>
            </form>

            <div className="mt-8 p-4 bg-[#161b22] border border-[#30363d] rounded-xl">
              <div className="text-xs font-semibold text-slate-500 mb-2">Demo Credentials</div>
              <div className="text-xs text-slate-400">Email: admin@hashpipms.com</div>
              <div className="text-xs text-slate-400">Password: Demo@1234</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

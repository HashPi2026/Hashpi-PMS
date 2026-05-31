import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { updateRoomStatus } from '../store/slices/roomSlice'
import { Sparkles, CheckCircle2, Clock, User, BedDouble, AlertCircle, RefreshCw, Plus, X, Filter } from 'lucide-react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

interface HKTask {
  id: string
  roomNumber: string
  floor: number
  roomType: string
  taskType: 'CLEANING' | 'TURNDOWN' | 'DEEP_CLEAN' | 'INSPECTION' | 'LAUNDRY'
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'INSPECTED'
  assignedTo?: string
  guestName?: string
  notes?: string
  estimatedMinutes?: number
}

const staff = ['Meera Devi', 'Lakshmi R', 'Rekha Singh', 'Pooja Nair', 'Savita Kumari']
const PRIORITY_CONFIG = {
  LOW:    { color: 'text-slate-400',   bg: 'bg-slate-500/10',   label: 'Low' },
  MEDIUM: { color: 'text-blue-400',    bg: 'bg-blue-500/10',    label: 'Medium' },
  HIGH:   { color: 'text-orange-400',  bg: 'bg-orange-500/10',  label: 'High' },
  URGENT: { color: 'text-red-400',     bg: 'bg-red-500/10',     label: 'Urgent' },
}
const TASK_CONFIG = {
  CLEANING:   { icon: '🧹', label: 'Cleaning' },
  TURNDOWN:   { icon: '🌙', label: 'Turndown' },
  DEEP_CLEAN: { icon: '✨', label: 'Deep Clean' },
  INSPECTION: { icon: '🔍', label: 'Inspection' },
  LAUNDRY:    { icon: '👕', label: 'Laundry' },
}

const initialTasks: HKTask[] = [
  { id: 't1', roomNumber: '102', floor: 1, roomType: 'Standard Room', taskType: 'CLEANING', priority: 'HIGH', status: 'PENDING', assignedTo: 'Meera Devi', guestName: 'Check-out', estimatedMinutes: 30 },
  { id: 't2', roomNumber: '206', floor: 2, roomType: 'Executive Room', taskType: 'CLEANING', priority: 'HIGH', status: 'IN_PROGRESS', assignedTo: 'Lakshmi R', guestName: 'Check-out', estimatedMinutes: 45 },
  { id: 't3', roomNumber: '303', floor: 3, roomType: 'Deluxe Suite', taskType: 'DEEP_CLEAN', priority: 'MEDIUM', status: 'PENDING', notes: 'Long stay guest, full deep clean', estimatedMinutes: 90 },
  { id: 't4', roomNumber: '201', floor: 2, roomType: 'Deluxe Room', taskType: 'INSPECTION', priority: 'MEDIUM', status: 'PENDING', notes: 'Ready for next check-in', estimatedMinutes: 15 },
  { id: 't5', roomNumber: '103', floor: 1, roomType: 'Standard Room', taskType: 'TURNDOWN', priority: 'LOW', status: 'PENDING', guestName: 'Vijay Sharma', assignedTo: 'Rekha Singh', estimatedMinutes: 20 },
  { id: 't6', roomNumber: '301', floor: 3, roomType: 'Deluxe Suite', taskType: 'TURNDOWN', priority: 'URGENT', status: 'PENDING', guestName: 'Arjun Sharma (VIP)', notes: 'VIP guest — champagne setup', estimatedMinutes: 45 },
  { id: 't7', roomNumber: '104', floor: 1, roomType: 'Standard Room', taskType: 'CLEANING', priority: 'LOW', status: 'COMPLETED', assignedTo: 'Pooja Nair', estimatedMinutes: 30 },
  { id: 't8', roomNumber: '204', floor: 2, roomType: 'Executive Room', taskType: 'INSPECTION', priority: 'MEDIUM', status: 'INSPECTED', assignedTo: 'Savita Kumari', estimatedMinutes: 15 },
]

function TaskCard({ task, onUpdate }: { task: HKTask; onUpdate: (t: Partial<HKTask>) => void }) {
  const p = PRIORITY_CONFIG[task.priority]
  const t = TASK_CONFIG[task.taskType]

  return (
    <div className={clsx('pms-card p-4 transition-all hover:-translate-y-0.5',
      task.status === 'COMPLETED' || task.status === 'INSPECTED' ? 'opacity-60' : ''
    )}>
      <div className="flex items-start gap-3">
        <div className="text-2xl">{t.icon}</div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg font-bold text-white">#{task.roomNumber}</span>
            <span className={clsx('text-[10px] font-bold px-1.5 py-0.5 rounded', p.bg, p.color)}>{p.label}</span>
            <span className="text-[10px] text-slate-500">{t.label}</span>
          </div>
          <div className="text-xs text-slate-500 mb-1">{task.roomType} • Floor {task.floor}</div>
          {task.guestName && <div className="text-xs text-slate-400 flex items-center gap-1"><User className="w-3 h-3" />{task.guestName}</div>}
          {task.notes && <div className="text-xs text-slate-500 mt-1 italic">"{task.notes}"</div>}
          {task.estimatedMinutes && <div className="text-xs text-slate-600 mt-1"><Clock className="w-3 h-3 inline mr-1" />~{task.estimatedMinutes} mins</div>}
        </div>
      </div>

      {/* Assigned To */}
      <div className="mt-3 flex items-center gap-2">
        <select
          value={task.assignedTo || ''}
          onChange={e => onUpdate({ assignedTo: e.target.value })}
          className="flex-1 text-xs bg-[#0d1117] border border-[#30363d] rounded-lg px-2 py-1.5 text-slate-300 outline-none focus:border-brand-500"
        >
          <option value="">Unassigned</option>
          {staff.map(s => <option key={s}>{s}</option>)}
        </select>
      </div>

      {/* Status Buttons */}
      <div className="mt-2 flex gap-1.5">
        {task.status === 'PENDING' && (
          <button onClick={() => onUpdate({ status: 'IN_PROGRESS' })} className="flex-1 text-xs py-1.5 bg-blue-500/10 text-blue-400 border border-blue-500/30 rounded-lg hover:bg-blue-500/20 transition-colors">
            Start
          </button>
        )}
        {task.status === 'IN_PROGRESS' && (
          <button onClick={() => { onUpdate({ status: 'COMPLETED' }); toast.success(`Room ${task.roomNumber} cleaning done!`) }} className="flex-1 text-xs py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded-lg hover:bg-emerald-500/20 transition-colors">
            Mark Done
          </button>
        )}
        {task.status === 'COMPLETED' && (
          <button onClick={() => { onUpdate({ status: 'INSPECTED' }); toast.success(`Room ${task.roomNumber} inspected!`) }} className="flex-1 text-xs py-1.5 bg-purple-500/10 text-purple-400 border border-purple-500/30 rounded-lg hover:bg-purple-500/20 transition-colors">
            Inspect
          </button>
        )}
        {(task.status === 'COMPLETED' || task.status === 'INSPECTED') && (
          <span className={clsx('flex-1 text-xs py-1.5 rounded-lg text-center', task.status === 'INSPECTED' ? 'bg-purple-500/10 text-purple-400' : 'bg-emerald-500/10 text-emerald-400')}>
            {task.status === 'INSPECTED' ? '✓ Inspected' : '✓ Done'}
          </span>
        )}
      </div>
    </div>
  )
}

export default function HousekeepingPage() {
  const { rooms } = useSelector((s: RootState) => s.room)
  const dispatch = useDispatch()
  const [tasks, setTasks] = useState(initialTasks)
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [filterFloor, setFilterFloor] = useState('ALL')

  const updateTask = (id: string, updates: Partial<HKTask>) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t))
  }

  const filtered = tasks.filter(t => {
    const matchStatus = filterStatus === 'ALL' || t.status === filterStatus
    const matchFloor = filterFloor === 'ALL' || t.floor === parseInt(filterFloor)
    return matchStatus && matchFloor
  })

  const columns = [
    { status: 'PENDING',    label: 'Pending',    color: 'text-orange-400', count: tasks.filter(t => t.status === 'PENDING').length },
    { status: 'IN_PROGRESS', label: 'In Progress', color: 'text-blue-400',   count: tasks.filter(t => t.status === 'IN_PROGRESS').length },
    { status: 'COMPLETED',  label: 'Completed',  color: 'text-emerald-400', count: tasks.filter(t => t.status === 'COMPLETED').length },
    { status: 'INSPECTED',  label: 'Inspected',  color: 'text-purple-400',  count: tasks.filter(t => t.status === 'INSPECTED').length },
  ]

  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">Housekeeping</h1>
          <p className="page-subtitle">{tasks.length} tasks • {tasks.filter(t => t.status === 'PENDING').length} pending</p>
        </div>
        <div className="flex items-center gap-2">
          <select className="pms-select text-xs w-32" value={filterFloor} onChange={e => setFilterFloor(e.target.value)}>
            <option value="ALL">All Floors</option>
            {[1,2,3,4,5].map(f => <option key={f} value={f}>Floor {f}</option>)}
          </select>
          <button onClick={() => toast.success('Tasks refreshed!')} className="btn-secondary flex items-center gap-2"><RefreshCw className="w-4 h-4" />Refresh</button>
          <button className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />Add Task</button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {columns.map(c => (
          <div key={c.status} className={clsx('pms-card p-4 cursor-pointer hover:border-brand-500/30 transition-all', filterStatus === c.status && 'border-brand-500/50 bg-brand-600/5')}
            onClick={() => setFilterStatus(filterStatus === c.status ? 'ALL' : c.status)}>
            <div className={clsx('text-3xl font-bold', c.color)}>{c.count}</div>
            <div className="text-xs text-slate-500 mt-1">{c.label}</div>
          </div>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {columns.map(col => (
          <div key={col.status} className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className={clsx('text-sm font-semibold', col.color)}>{col.label}</h3>
              <span className="text-xs text-slate-600 bg-[#21262d] px-2 py-0.5 rounded-full">{col.count}</span>
            </div>
            <div className="space-y-3 min-h-32">
              {filtered.filter(t => t.status === col.status).map(task => (
                <TaskCard key={task.id} task={task} onUpdate={updates => updateTask(task.id, updates)} />
              ))}
              {filtered.filter(t => t.status === col.status).length === 0 && (
                <div className="text-center py-8 text-slate-600 text-xs border border-dashed border-[#30363d] rounded-xl">Empty</div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

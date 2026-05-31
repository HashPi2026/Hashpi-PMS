import { useState } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { RootState } from '../store'
import { updateRoomStatus, setSelectedRoom, Room, RoomStatus } from '../store/slices/roomSlice'
import {
  BedDouble, Filter, Grid3X3, LayoutGrid, RefreshCw, Plus,
  User, Calendar, ArrowRight, ChevronDown, CheckCircle2,
  XCircle, Wrench, Sparkles, AlertTriangle, Info, X
} from 'lucide-react'
import { clsx } from 'clsx'
import toast from 'react-hot-toast'

const STATUS_CONFIG: Record<RoomStatus, { label: string; color: string; bg: string; border: string; dot: string }> = {
  VACANT:     { label: 'Vacant',      color: 'text-emerald-400', bg: 'bg-emerald-500/10',  border: 'border-l-emerald-500', dot: 'bg-emerald-400' },
  OCCUPIED:   { label: 'Occupied',    color: 'text-blue-400',    bg: 'bg-blue-500/10',     border: 'border-l-blue-500',    dot: 'bg-blue-400' },
  DIRTY:      { label: 'Dirty',       color: 'text-orange-400',  bg: 'bg-orange-500/10',   border: 'border-l-orange-500',  dot: 'bg-orange-400' },
  CLEAN:      { label: 'Clean',       color: 'text-emerald-300', bg: 'bg-emerald-400/10',  border: 'border-l-emerald-300', dot: 'bg-emerald-300' },
  INSPECTED:  { label: 'Inspected',   color: 'text-purple-400',  bg: 'bg-purple-500/10',   border: 'border-l-purple-500',  dot: 'bg-purple-400' },
  OUT_OF_ORDER:  { label: 'OOO',      color: 'text-red-400',     bg: 'bg-red-500/10',      border: 'border-l-red-500',     dot: 'bg-red-400' },
  MAINTENANCE:   { label: 'Maint.',   color: 'text-yellow-400',  bg: 'bg-yellow-500/10',   border: 'border-l-yellow-500',  dot: 'bg-yellow-400' },
}

function RoomCard({ room, onClick }: { room: Room; onClick: () => void }) {
  const cfg = STATUS_CONFIG[room.status]
  return (
    <div
      onClick={onClick}
      className={clsx(
        'pms-card border-l-4 p-3.5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover',
        cfg.border
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-white">#{room.roomNumber}</span>
          <span className={clsx('text-[10px] font-bold px-2 py-0.5 rounded-full', cfg.bg, cfg.color)}>
            {cfg.label}
          </span>
        </div>
        <div className="text-[10px] text-slate-500 bg-[#21262d] px-2 py-0.5 rounded-full">{room.roomTypeCode}</div>
      </div>
      <div className="text-xs text-slate-400 mb-2 truncate">{room.roomType}</div>
      {room.status === 'OCCUPIED' && room.guestName ? (
        <div className="mt-1 space-y-1">
          <div className="flex items-center gap-1.5 text-xs">
            <User className="w-3 h-3 text-blue-400" />
            <span className="text-white font-medium truncate">{room.guestName}</span>
          </div>
          {room.checkOut && (
            <div className="flex items-center gap-1.5 text-xs text-slate-500">
              <Calendar className="w-3 h-3" />
              <span>CO: {room.checkOut}</span>
            </div>
          )}
        </div>
      ) : room.status === 'DIRTY' && room.hkAssignedTo ? (
        <div className="flex items-center gap-1.5 text-xs text-orange-400">
          <Sparkles className="w-3 h-3" />
          <span>{room.hkAssignedTo}</span>
        </div>
      ) : room.status === 'MAINTENANCE' || room.status === 'OUT_OF_ORDER' ? (
        <div className="text-xs text-slate-500 truncate">{room.notes || 'See maintenance log'}</div>
      ) : (
        <div className="flex items-center gap-1">
          {room.amenities.slice(0, 3).map(a => (
            <span key={a} className="text-[9px] text-slate-600 bg-[#21262d] px-1.5 py-0.5 rounded">{a}</span>
          ))}
        </div>
      )}
      <div className="mt-2 pt-2 border-t border-[#30363d] flex items-center justify-between">
        <div className="text-xs text-slate-500">F{room.floor} • {room.view || 'Garden'}</div>
        <div className="text-xs font-semibold text-white">₹{room.basePrice.toLocaleString('en-IN')}</div>
      </div>
    </div>
  )
}

function RoomDetailModal({ room, onClose }: { room: Room; onClose: () => void }) {
  const dispatch = useDispatch()
  const cfg = STATUS_CONFIG[room.status]

  const handleStatusChange = (newStatus: RoomStatus) => {
    dispatch(updateRoomStatus({ roomId: room.id, status: newStatus }))
    toast.success(`Room ${room.roomNumber} marked as ${STATUS_CONFIG[newStatus].label}`)
    onClose()
  }

  const allowedTransitions: Record<RoomStatus, RoomStatus[]> = {
    VACANT: ['DIRTY', 'MAINTENANCE', 'OUT_OF_ORDER'],
    OCCUPIED: ['DIRTY'],
    DIRTY: ['CLEAN', 'INSPECTED'],
    CLEAN: ['INSPECTED', 'VACANT'],
    INSPECTED: ['VACANT'],
    OUT_OF_ORDER: ['MAINTENANCE', 'VACANT'],
    MAINTENANCE: ['OUT_OF_ORDER', 'DIRTY', 'VACANT'],
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="pms-card rounded-2xl p-6 w-full max-w-lg animate-slide-up">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-2xl font-bold text-white">Room #{room.roomNumber}</h2>
              <span className={clsx('badge text-xs font-bold', cfg.bg, cfg.color)}>{cfg.label}</span>
            </div>
            <p className="text-sm text-slate-500 mt-0.5">{room.roomType} • Floor {room.floor} • {room.view}</p>
          </div>
          <button onClick={onClose} className="btn-icon"><X className="w-4 h-4" /></button>
        </div>

        {/* Current Guest */}
        {room.status === 'OCCUPIED' && room.guestName && (
          <div className="pms-card p-4 mb-4 border-l-4 border-l-blue-500">
            <div className="text-xs font-semibold text-slate-500 uppercase mb-2">Current Guest</div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-brand flex items-center justify-center font-bold text-white">
                {room.guestName.charAt(0)}
              </div>
              <div>
                <div className="font-semibold text-white">{room.guestName}</div>
                <div className="text-xs text-slate-500">Check-out: {room.checkOut}</div>
              </div>
            </div>
          </div>
        )}

        {/* Notes */}
        {room.notes && (
          <div className="flex items-start gap-2 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg mb-4">
            <AlertTriangle className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
            <span className="text-xs text-yellow-300">{room.notes}</span>
          </div>
        )}

        {/* Room Details */}
        <div className="grid grid-cols-2 gap-3 mb-5 text-xs">
          <div className="pms-card p-3">
            <div className="text-slate-500 mb-1">Type</div>
            <div className="font-semibold text-white">{room.roomType}</div>
          </div>
          <div className="pms-card p-3">
            <div className="text-slate-500 mb-1">Base Price</div>
            <div className="font-semibold text-white">₹{room.basePrice.toLocaleString('en-IN')}/night</div>
          </div>
          <div className="pms-card p-3">
            <div className="text-slate-500 mb-1">Max Occupancy</div>
            <div className="font-semibold text-white">{room.maxOccupancy} guests</div>
          </div>
          <div className="pms-card p-3">
            <div className="text-slate-500 mb-1">Floor / View</div>
            <div className="font-semibold text-white">F{room.floor} • {room.view}</div>
          </div>
        </div>

        {/* Amenities */}
        <div className="mb-5">
          <div className="text-xs font-semibold text-slate-500 uppercase mb-2">Amenities</div>
          <div className="flex flex-wrap gap-1.5">
            {room.amenities.map(a => (
              <span key={a} className="text-xs bg-[#21262d] border border-[#30363d] text-slate-300 px-2 py-1 rounded-lg">{a}</span>
            ))}
          </div>
        </div>

        {/* Status Change */}
        <div>
          <div className="text-xs font-semibold text-slate-500 uppercase mb-2">Change Status</div>
          <div className="flex flex-wrap gap-2">
            {allowedTransitions[room.status].map(s => {
              const c = STATUS_CONFIG[s]
              return (
                <button key={s} onClick={() => handleStatusChange(s)}
                  className={clsx('px-3 py-2 rounded-lg text-xs font-semibold transition-all border hover:scale-105', c.bg, c.color, `border-${c.dot.replace('bg-', '')}/30`)}>
                  → {c.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function RoomRackPage() {
  const { rooms } = useSelector((s: RootState) => s.room)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [floorFilter, setFloorFilter] = useState('ALL')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [typeFilter, setTypeFilter] = useState('ALL')

  const floors = [...new Set(rooms.map(r => r.floor))].sort()
  const types = [...new Set(rooms.map(r => r.roomTypeCode))]

  const filtered = rooms.filter(r => {
    const matchFloor = floorFilter === 'ALL' || r.floor === parseInt(floorFilter)
    const matchStatus = statusFilter === 'ALL' || r.status === statusFilter
    const matchType = typeFilter === 'ALL' || r.roomTypeCode === typeFilter
    return matchFloor && matchStatus && matchType
  })

  const statusCounts = Object.keys(STATUS_CONFIG).reduce((acc, s) => {
    acc[s as RoomStatus] = rooms.filter(r => r.status === s).length
    return acc
  }, {} as Record<RoomStatus, number>)

  return (
    <div className="space-y-5 animate-slide-up">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">Room Rack</h1>
          <p className="page-subtitle">{rooms.length} total rooms • Visual floor plan</p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-secondary flex items-center gap-2"><RefreshCw className="w-4 h-4" />Refresh</button>
        </div>
      </div>

      {/* Status Legend */}
      <div className="pms-card p-4">
        <div className="flex flex-wrap gap-3">
          {Object.entries(STATUS_CONFIG).map(([s, cfg]) => (
            <button
              key={s}
              onClick={() => setStatusFilter(statusFilter === s ? 'ALL' : s)}
              className={clsx(
                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border',
                statusFilter === s
                  ? `${cfg.bg} ${cfg.color} border-current`
                  : 'border-[#30363d] text-slate-400 hover:border-slate-500'
              )}
            >
              <div className={clsx('w-2 h-2 rounded-full', cfg.dot)} />
              {cfg.label}
              <span className={clsx('font-bold', cfg.color)}>{statusCounts[s as RoomStatus]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <select className="pms-select w-32 text-xs" value={floorFilter} onChange={e => setFloorFilter(e.target.value)}>
          <option value="ALL">All Floors</option>
          {floors.map(f => <option key={f} value={f}>Floor {f}</option>)}
        </select>
        <select className="pms-select w-36 text-xs" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="ALL">All Types</option>
          {types.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <div className="ml-auto text-xs text-slate-500 self-center">{filtered.length} rooms shown</div>
      </div>

      {/* Room Grid — by floor */}
      {floors.filter(f => floorFilter === 'ALL' || f === parseInt(floorFilter)).map(floor => {
        const floorRooms = filtered.filter(r => r.floor === floor)
        if (floorRooms.length === 0) return null
        return (
          <div key={floor}>
            <div className="flex items-center gap-3 mb-3">
              <div className="text-xs font-bold text-slate-500 uppercase tracking-wider">Floor {floor}</div>
              <div className="flex-1 h-px bg-[#21262d]" />
              <div className="text-xs text-slate-600">{floorRooms.length} rooms</div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
              {floorRooms.map(room => (
                <RoomCard key={room.id} room={room} onClick={() => setSelectedRoom(room)} />
              ))}
            </div>
          </div>
        )
      })}

      {selectedRoom && <RoomDetailModal room={selectedRoom} onClose={() => setSelectedRoom(null)} />}
    </div>
  )
}

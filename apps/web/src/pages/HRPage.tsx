import { useState } from 'react'
import { UserCog, Plus, Clock, Calendar, DollarSign } from 'lucide-react'
import toast from 'react-hot-toast'
import { clsx } from 'clsx'

const employees = [
  { id: 'e1', name: 'Ramesh Kumar', dept: 'Front Office', designation: 'Front Desk Agent', shift: 'MORNING', status: 'PRESENT', salary: 28000, joined: '2024-01-15' },
  { id: 'e2', name: 'Meera Devi', dept: 'Housekeeping', designation: 'Room Attendant', shift: 'MORNING', status: 'PRESENT', salary: 22000, joined: '2024-03-10' },
  { id: 'e3', name: 'Suresh Patel', dept: 'F&B', designation: 'Restaurant Manager', shift: 'AFTERNOON', status: 'PRESENT', salary: 45000, joined: '2023-08-01' },
  { id: 'e4', name: 'Lakshmi R', dept: 'Housekeeping', designation: 'Floor Supervisor', shift: 'MORNING', status: 'ABSENT', salary: 32000, joined: '2023-11-20' },
  { id: 'e5', name: 'Anand Sharma', dept: 'Security', designation: 'Security Guard', shift: 'NIGHT', status: 'PRESENT', salary: 25000, joined: '2024-06-05' },
]

export default function HRPage() {
  const present = employees.filter(e => e.status === 'PRESENT').length
  return (
    <div className="space-y-5 animate-slide-up">
      <div className="page-header">
        <div>
          <h1 className="page-title">HR Module</h1>
          <p className="page-subtitle">{employees.length} employees • {present} present today</p>
        </div>
        <button onClick={() => toast.success('Add employee form!')} className="btn-primary flex items-center gap-2"><Plus className="w-4 h-4" />Add Employee</button>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: 'Total Staff', value: employees.length, color: 'text-white' },
          { label: 'Present Today', value: present, color: 'text-emerald-400' },
          { label: 'Absent', value: employees.filter(e => e.status === 'ABSENT').length, color: 'text-red-400' },
          { label: 'Monthly Payroll', value: `₹${(employees.reduce((s, e) => s + e.salary, 0)/1000).toFixed(0)}k`, color: 'text-brand-400' },
        ].map(s => (
          <div key={s.label} className="pms-card p-4">
            <div className={clsx('text-2xl font-bold', s.color)}>{s.value}</div>
            <div className="text-xs text-slate-500 mt-1">{s.label}</div>
          </div>
        ))}
      </div>
      <div className="pms-card overflow-hidden">
        <table className="pms-table">
          <thead><tr><th>Employee</th><th>Department</th><th>Designation</th><th>Shift</th><th>Attendance</th><th>Salary</th><th>Joined</th></tr></thead>
          <tbody>
            {employees.map(e => (
              <tr key={e.id} className="border-b border-[#30363d]/50">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-brand flex items-center justify-center text-xs font-bold text-white">{e.name.charAt(0)}</div>
                    <span className="font-semibold text-white">{e.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-slate-300">{e.dept}</td>
                <td className="px-4 py-3 text-sm text-slate-400">{e.designation}</td>
                <td className="px-4 py-3 text-xs">
                  <span className={clsx('badge', e.shift === 'MORNING' ? 'badge-confirmed' : e.shift === 'AFTERNOON' ? 'badge-tentative' : 'badge-checked-out')}>{e.shift}</span>
                </td>
                <td className="px-4 py-3">
                  <span className={clsx('badge', e.status === 'PRESENT' ? 'badge-checked-in' : 'badge-cancelled')}>{e.status}</span>
                </td>
                <td className="px-4 py-3 text-sm font-semibold text-white">₹{e.salary.toLocaleString('en-IN')}</td>
                <td className="px-4 py-3 text-sm text-slate-400">{e.joined}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

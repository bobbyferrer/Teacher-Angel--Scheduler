import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import StatCard from '../components/ui/StatCard'
import StatusBadge from '../components/ui/StatusBadge'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import EmptyState from '../components/ui/EmptyState'
import { formatDate, formatTime, formatTimestamp } from '../utils/formatters'
import { subscribeToSlots, subscribeToAllRequests, subscribeToAllSessions, subscribeToAllStudents } from '../services'

export default function AdminDashboardPage() {
  const [slots, setSlots]       = useState([])
  const [requests, setRequests] = useState([])
  const [sessions, setSessions] = useState([])
  const [students, setStudents] = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    let n = 0
    const check = () => { if (++n === 4) setLoading(false) }
    const u1 = subscribeToSlots((d)           => { setSlots(d);    check() })
    const u2 = subscribeToAllRequests((d)     => { setRequests(d); check() })
    const u3 = subscribeToAllSessions((d)     => { setSessions(d); check() })
    const u4 = subscribeToAllStudents((d)     => { setStudents(d); check() })
    return () => { u1(); u2(); u3(); u4() }
  }, [])

  const availableCount = slots.filter(s => s.status === 'available').length
  const pendingCount   = requests.filter(r => r.status === 'pending').length
  const recentReqs     = requests.slice(0, 7)

  if (loading) return <AppShell><LoadingSpinner /></AppShell>

  return (
    <AppShell>
      <div className="space-y-6">

        {/* Page header */}
        <div className="page-header items-end">
          <div>
            <h1 className="page-title">Dashboard</h1>
            <p className="page-subtitle">Overview of your tutoring schedule system.</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Link to="/admin/slots" className="btn-secondary btn-sm">
              <PlusIcon className="w-3.5 h-3.5" /> New Slot
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard label="Open Slots"         value={availableCount}   color="emerald" icon={<CalIcon />} />
          <StatCard label="Pending Requests"   value={pendingCount}     color="amber"   icon={<InboxIcon />}
            sublabel={pendingCount > 0 ? 'Needs review' : 'All clear'} />
          <StatCard label="Confirmed Sessions" value={sessions.length}  color="blue"    icon={<CheckIcon />} />
          <StatCard label="Students"           value={students.length}  color="violet"  icon={<UsersIcon />} />
        </div>

        {/* Two-column grid */}
        <div className="grid lg:grid-cols-5 gap-6">

          {/* Recent Requests — wider */}
          <div className="lg:col-span-3 card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent Requests</h2>
                <p className="card-description">Latest slot requests from parents</p>
              </div>
              <Link to="/admin/requests" className="text-xs text-brand-600 hover:text-brand-700 font-medium hover:underline underline-offset-2">
                View all →
              </Link>
            </div>
            {recentReqs.length === 0 ? (
              <EmptyState title="No requests yet" description="When parents submit requests they'll show up here." />
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Requested slot</th>
                    <th>Status</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReqs.map((req) => {
                    const slot    = slots.find(s => s.id === req.slotId)
                    const student = students.find(s => s.id === req.studentId)
                    return (
                      <tr key={req.id}>
                        <td className="font-primary">{student?.name ?? '—'}</td>
                        <td>
                          {slot
                            ? <span className="font-mono text-xs">{formatDate(slot.date)}&nbsp; {formatTime(slot.startTime)}</span>
                            : <span className="text-gray-400">—</span>
                          }
                        </td>
                        <td><StatusBadge status={req.status} /></td>
                        <td className="text-gray-400">{formatTimestamp(req.createdAt)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* Confirmed Sessions — narrower */}
          <div className="lg:col-span-2 card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Confirmed Sessions</h2>
                <p className="card-description">{sessions.length} total</p>
              </div>
            </div>
            {sessions.length === 0 ? (
              <EmptyState title="No sessions yet" description="Approved requests create confirmed sessions." />
            ) : (
              <div className="divide-y divide-gray-50">
                {sessions.slice(0, 8).map((s) => (
                  <div key={s.id} className="flex items-start gap-3 px-6 py-3.5 hover:bg-gray-50/60 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-brand-600">
                        {s.studentName?.charAt(0) ?? '?'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{s.studentName}</p>
                      <p className="text-xs text-gray-500 mt-0.5 font-mono">
                        {formatDate(s.slotDate)} · {formatTime(s.slotStartTime)}
                      </p>
                    </div>
                    <StatusBadge status={s.status} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { to: '/admin/slots',    label: 'Manage Slots',     desc: 'Create or edit availability windows',      icon: <CalIcon />,   color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
            { to: '/admin/requests', label: 'Review Requests',  desc: `${pendingCount} request${pendingCount !== 1 ? 's' : ''} awaiting approval`, icon: <InboxIcon />,  color: 'text-amber-600 bg-amber-50 border-amber-200' },
            { to: '/admin/students', label: 'Students',         desc: `${students.length} enrolled student${students.length !== 1 ? 's' : ''}`,    icon: <UsersIcon />,  color: 'text-brand-600 bg-brand-50 border-brand-200' },
          ].map(({ to, label, desc, icon, color }) => (
            <Link key={to} to={to}
              className="card p-5 flex items-center gap-4 hover:shadow-card-hover transition-all duration-200 group"
            >
              <div className={`w-10 h-10 rounded-xl border flex items-center justify-center flex-shrink-0 ${color} group-hover:scale-105 transition-transform`}>
                {icon}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-gray-900">{label}</p>
                <p className="text-xs text-gray-500 truncate mt-0.5">{desc}</p>
              </div>
              <svg className="w-4 h-4 text-gray-300 ml-auto flex-shrink-0 group-hover:text-gray-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
              </svg>
            </Link>
          ))}
        </div>

      </div>
    </AppShell>
  )
}

const CalIcon   = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" /></svg>
const InboxIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.012 1.244l.256.512a2.25 2.25 0 002.013 1.244h3.218a2.25 2.25 0 002.013-1.244l.256-.512a2.25 2.25 0 012.013-1.244h3.859m-19.5.338V18a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18v-4.162c0-.224-.034-.447-.1-.661L19.24 5.338a2.25 2.25 0 00-2.15-1.588H6.911a2.25 2.25 0 00-2.15 1.588L2.35 13.177a2.25 2.25 0 00-.1.661z" /></svg>
const CheckIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
const UsersIcon = () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}><path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" /></svg>
const PlusIcon  = ({ className }) => <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>

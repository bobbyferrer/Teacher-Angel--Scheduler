import { useState, useEffect } from 'react'
import AppShell from '../components/layout/AppShell'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { useAuth } from '../app/AuthContext'
import { subscribeToParentSessions, subscribeToParentRequests, subscribeToParentStudents } from '../services'
import { formatDate, formatTime, formatTimestamp } from '../utils/formatters'

export default function MySchedulesPage() {
  const { user }  = useAuth()
  const [sessions,  setSessions]  = useState([])
  const [requests,  setRequests]  = useState([])
  const [students,  setStudents]  = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    if (!user) return
    let n = 0
    const check = () => { if (++n === 3) setLoading(false) }
    const u1 = subscribeToParentSessions(user.uid, d  => { setSessions(d);  check() })
    const u2 = subscribeToParentRequests(user.uid, d  => { setRequests(d);  check() })
    const u3 = subscribeToParentStudents(user.uid, d  => { setStudents(d);  check() })
    return () => { u1(); u2(); u3() }
  }, [user])

  if (loading) return <AppShell><LoadingSpinner /></AppShell>

  return (
    <AppShell>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">My Schedule</h1>
          <p className="page-subtitle">All confirmed sessions and your request history.</p>
        </div>

        {/* Confirmed sessions grid */}
        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-500" />
            Confirmed Sessions
            <span className="text-xs font-normal text-gray-400 ml-1">({sessions.length})</span>
          </h2>
          {sessions.length === 0 ? (
            <div className="card">
              <EmptyState
                title="No confirmed sessions yet"
                description="Once the teacher approves a request, your confirmed sessions will show here."
                icon={
                  <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                  </svg>
                }
              />
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {sessions.map(s => (
                <div key={s.id} className="card p-5 hover:shadow-card-hover transition-all duration-200">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center shadow-sm">
                      <span className="text-sm font-bold text-white">{s.studentName?.charAt(0) ?? '?'}</span>
                    </div>
                    <StatusBadge status={s.status} />
                  </div>
                  <h3 className="text-sm font-semibold text-gray-900 mb-1">{s.studentName}</h3>
                  <p className="text-sm font-medium text-brand-700">{formatDate(s.slotDate)}</p>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">
                    {formatTime(s.slotStartTime)} – {formatTime(s.slotEndTime)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Request history table */}
        <section>
          <h2 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-gray-300" />
            Request History
            <span className="text-xs font-normal text-gray-400 ml-1">({requests.length})</span>
          </h2>
          <div className="card overflow-hidden">
            {requests.length === 0 ? (
              <EmptyState title="No requests yet" description="Your slot requests will appear here once submitted." />
            ) : (
              <table className="table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Submitted</th>
                  </tr>
                </thead>
                <tbody>
                  {requests.map(req => {
                    const student = students.find(s => s.id === req.studentId)
                    return (
                      <tr key={req.id}>
                        <td>
                          <div className="flex items-center gap-2.5">
                            <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                              <span className="text-2xs font-bold text-brand-700">{student?.name?.charAt(0) ?? '?'}</span>
                            </div>
                            <span className="font-semibold text-gray-900">{student?.name ?? '—'}</span>
                          </div>
                        </td>
                        <td>
                          {req.message
                            ? <span className="text-gray-500 italic text-xs">"{req.message}"</span>
                            : <span className="text-gray-300 text-xs">No message</span>
                          }
                        </td>
                        <td><StatusBadge status={req.status} /></td>
                        <td className="text-gray-400 text-xs">{formatTimestamp(req.createdAt)}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            )}
          </div>
        </section>

      </div>
    </AppShell>
  )
}

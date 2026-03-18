import { useState, useEffect } from 'react'
import AppShell from '../components/layout/AppShell'
import StatusBadge from '../components/ui/StatusBadge'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import Alert from '../components/ui/Alert'
import { useAuth } from '../app/AuthContext'
import { subscribeToAllRequests, approveRequest, rejectRequest,
         subscribeToSlots, subscribeToAllStudents, subscribeToAllUsers } from '../services'
import { formatDate, formatTime, formatTimestamp } from '../utils/formatters'

const TABS = ['pending', 'approved', 'rejected', 'all']

export default function ManageRequestsPage() {
  const { user }  = useAuth()
  const [requests,  setRequests]  = useState([])
  const [slots,     setSlots]     = useState([])
  const [students,  setStudents]  = useState([])
  const [users,     setUsers]     = useState([])
  const [loading,   setLoading]   = useState(true)
  const [tab,       setTab]       = useState('pending')
  const [busy,      setBusy]      = useState('')
  const [toast,     setToast]     = useState(null)

  useEffect(() => {
    let n = 0
    const check = () => { if (++n === 4) setLoading(false) }
    const u1 = subscribeToAllRequests(d  => { setRequests(d);  check() })
    const u2 = subscribeToSlots(d        => { setSlots(d);     check() })
    const u3 = subscribeToAllStudents(d  => { setStudents(d);  check() })
    const u4 = subscribeToAllUsers(d     => { setUsers(d);     check() })
    return () => { u1(); u2(); u3(); u4() }
  }, [])

  const flash = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3500)
  }

  const handleApprove = async (req) => {
    setBusy(req.id + '_a')
    try   { await approveRequest(req.id, user.uid); flash('Request approved — session confirmed.') }
    catch (e) { flash(e.message, 'error') }
    finally   { setBusy('') }
  }

  const handleReject = async (req) => {
    if (!confirm('Reject this request?')) return
    setBusy(req.id + '_r')
    try   { await rejectRequest(req.id, user.uid); flash('Request rejected.') }
    catch (e) { flash(e.message, 'error') }
    finally   { setBusy('') }
  }

  const counts   = TABS.reduce((acc, t) => ({ ...acc, [t]: t === 'all' ? requests.length : requests.filter(r => r.status === t).length }), {})
  const filtered = tab === 'all' ? requests : requests.filter(r => r.status === tab)

  if (loading) return <AppShell><LoadingSpinner /></AppShell>

  return (
    <AppShell>
      <div className="space-y-5">

        <div className="page-header">
          <div>
            <h1 className="page-title">Schedule Requests</h1>
            <p className="page-subtitle">Review and action parent slot requests.</p>
          </div>
        </div>

        {toast && (
          <Alert type={toast.type} onDismiss={() => setToast(null)}>
            {toast.msg}
          </Alert>
        )}

        {/* Tab bar */}
        <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
          {TABS.map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-all ${
                tab === t ? 'bg-white text-gray-900 shadow-xs' : 'text-gray-500 hover:text-gray-700'
              }`}>
              {t}
              {counts[t] > 0 && (
                <span className={`ml-1.5 text-2xs font-semibold px-1.5 py-0.5 rounded-full ${
                  t === 'pending' && tab !== t
                    ? 'bg-amber-100 text-amber-700'
                    : tab === t ? 'bg-gray-100 text-gray-600' : 'bg-gray-200/60 text-gray-500'
                }`}>{counts[t]}</span>
              )}
            </button>
          ))}
        </div>

        <div className="card overflow-hidden">
          {filtered.length === 0 ? (
            <EmptyState title={`No ${tab === 'all' ? '' : tab + ' '}requests`} description="Nothing to show here." />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Parent</th>
                  <th>Slot</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  {tab === 'pending' && <th className="text-right">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filtered.map(req => {
                  const slot    = slots.find(s => s.id === req.slotId)
                  const student = students.find(s => s.id === req.studentId)
                  const parent  = users.find(u => u.uid === req.parentId)
                  const slotBooked = slot?.status === 'booked'
                  return (
                    <tr key={req.id}>
                      <td className="font-primary">{student?.name ?? '—'}</td>
                      <td>{parent?.name ?? '—'}</td>
                      <td>
                        {slot ? (
                          <span className="font-mono text-xs text-gray-600">
                            {formatDate(slot.date)}<br/>{formatTime(slot.startTime)}–{formatTime(slot.endTime)}
                          </span>
                        ) : <span className="text-gray-400">—</span>}
                      </td>
                      <td>
                        {req.message
                          ? <span className="text-gray-500 italic max-w-[160px] block truncate">"{req.message}"</span>
                          : <span className="text-gray-300">—</span>
                        }
                      </td>
                      <td><StatusBadge status={req.status} /></td>
                      <td className="text-gray-400 text-xs">{formatTimestamp(req.createdAt)}</td>
                      {tab === 'pending' && (
                        <td className="text-right">
                          {req.status === 'pending' ? (
                            <div className="flex items-center justify-end gap-1.5">
                              <button onClick={() => handleApprove(req)}
                                disabled={busy !== '' || slotBooked}
                                title={slotBooked ? 'Slot already booked' : ''}
                                className="btn-success btn-xs disabled:opacity-40">
                                {busy === req.id + '_a' ? '…' : 'Approve'}
                              </button>
                              <button onClick={() => handleReject(req)}
                                disabled={busy !== ''}
                                className="btn-outline-danger btn-xs disabled:opacity-40">
                                {busy === req.id + '_r' ? '…' : 'Reject'}
                              </button>
                            </div>
                          ) : null}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </AppShell>
  )
}

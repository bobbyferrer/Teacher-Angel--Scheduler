import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import AppShell from '../components/layout/AppShell'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import Alert from '../components/ui/Alert'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { useAuth } from '../app/AuthContext'
import { subscribeToAvailableSlots, subscribeToParentStudents,
         subscribeToParentRequests, createRequest, subscribeToParentSessions } from '../services'
import { formatDate, formatTime } from '../utils/formatters'

export default function ParentDashboardPage() {
  const { user, profile } = useAuth()
  const [slots,    setSlots]    = useState([])
  const [students, setStudents] = useState([])
  const [requests, setRequests] = useState([])
  const [sessions, setSessions] = useState([])
  const [loading,  setLoading]  = useState(true)

  const [open,     setOpen]     = useState(false)
  const [selSlot,  setSelSlot]  = useState(null)
  const [form,     setForm]     = useState({ studentId: '', message: '' })
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')
  const [success,  setSuccess]  = useState('')

  useEffect(() => {
    if (!user) return
    let n = 0
    const check = () => { if (++n === 4) setLoading(false) }
    const u1 = subscribeToAvailableSlots(d          => { setSlots(d);    check() })
    const u2 = subscribeToParentStudents(user.uid, d => { setStudents(d); check() })
    const u3 = subscribeToParentRequests(user.uid, d => { setRequests(d); check() })
    const u4 = subscribeToParentSessions(user.uid, d => { setSessions(d); check() })
    return () => { u1(); u2(); u3(); u4() }
  }, [user])

  const openReq = (slot) => {
    setSelSlot(slot)
    setForm({ studentId: students[0]?.id ?? '', message: '' })
    setError('')
    setOpen(true)
  }

  const handleRequest = async (e) => {
    e.preventDefault()
    if (!form.studentId) { setError('Please select a student.'); return }
    setSaving(true)
    try {
      await createRequest({ slotId: selSlot.id, studentId: form.studentId, message: form.message }, user.uid)
      setOpen(false)
      setSuccess('Request submitted! The teacher will review it shortly.')
      setTimeout(() => setSuccess(''), 5000)
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  const pending   = requests.filter(r => r.status === 'pending').length
  const firstName = profile?.name?.split(' ')[0] ?? 'there'

  if (loading) return <AppShell><LoadingSpinner /></AppShell>

  return (
    <AppShell>
      <div className="space-y-6">

        {/* Welcome banner */}
        <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-800 p-6 text-white relative overflow-hidden">
          {/* Decorative circles */}
          <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-white/5" />
          <div className="absolute -bottom-4 -right-4 w-20 h-20 rounded-full bg-white/5" />
          <div className="relative">
            <p className="text-brand-200 text-sm font-medium mb-1">Welcome back,</p>
            <h1 className="text-2xl font-bold tracking-tight">{firstName} 👋</h1>
            <p className="text-brand-200 text-sm mt-2">Request sessions for your child below.</p>
          </div>
          <div className="flex items-center gap-4 mt-5 relative">
            {[
              { v: slots.length,    l: 'Open Slots'  },
              { v: pending,         l: 'Pending'      },
              { v: sessions.length, l: 'Confirmed'    },
            ].map(({ v, l }) => (
              <div key={l} className="flex flex-col">
                <span className="text-xl font-bold tabular-nums">{v}</span>
                <span className="text-xs text-brand-200">{l}</span>
              </div>
            ))}
          </div>
        </div>

        {success && <Alert type="success" onDismiss={() => setSuccess('')}>{success}</Alert>}

        {/* Two-column layout on desktop */}
        <div className="grid lg:grid-cols-2 gap-6">

          {/* Available Slots */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Available Slots</h2>
                <p className="card-description">Tap Request to submit for a slot</p>
              </div>
              <span className="badge bg-emerald-50 text-emerald-700 border-emerald-200">{slots.length} open</span>
            </div>
            {slots.length === 0 ? (
              <EmptyState title="No available slots" description="Check back later — the teacher will add new openings soon." />
            ) : (
              <div className="divide-y divide-gray-50">
                {slots.map(slot => (
                  <div key={slot.id} className="flex items-center gap-4 px-6 py-4 hover:bg-gray-50/60 transition-colors group">
                    {/* Date badge */}
                    <div className="w-11 flex-shrink-0 text-center">
                      <p className="text-xs font-semibold text-gray-400 uppercase leading-none">
                        {new Date(slot.date + 'T00:00').toLocaleDateString('en', { month: 'short' })}
                      </p>
                      <p className="text-lg font-bold text-gray-900 leading-tight">
                        {new Date(slot.date + 'T00:00').getDate()}
                      </p>
                    </div>
                    <div className="w-px h-8 bg-gray-100 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900">
                        {new Date(slot.date + 'T00:00').toLocaleDateString('en', { weekday: 'long' })}
                      </p>
                      <p className="text-xs text-gray-500 font-mono mt-0.5">
                        {formatTime(slot.startTime)} – {formatTime(slot.endTime)}
                      </p>
                    </div>
                    <button
                      onClick={() => openReq(slot)}
                      disabled={students.length === 0}
                      title={students.length === 0 ? 'No students on your account' : ''}
                      className="btn-primary btn-sm flex-shrink-0 opacity-80 group-hover:opacity-100"
                    >
                      Request
                    </button>
                  </div>
                ))}
              </div>
            )}
            {students.length === 0 && slots.length > 0 && (
              <div className="px-6 pb-4">
                <p className="text-xs text-amber-600 text-center">
                  No students linked to your account. Contact the administrator.
                </p>
              </div>
            )}
          </div>

          {/* My Requests */}
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">My Requests</h2>
                <p className="card-description">Your submitted session requests</p>
              </div>
              <Link to="/parent/schedules" className="text-xs text-brand-600 hover:underline underline-offset-2 font-medium">
                Full history →
              </Link>
            </div>
            {requests.length === 0 ? (
              <EmptyState title="No requests yet" description="Select an available slot above and submit a request." />
            ) : (
              <div className="divide-y divide-gray-50">
                {requests.slice(0, 6).map(req => {
                  const student = students.find(s => s.id === req.studentId)
                  return (
                    <div key={req.id} className="flex items-center gap-4 px-6 py-3.5 hover:bg-gray-50/60 transition-colors">
                      <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-bold text-brand-700">
                          {student?.name?.charAt(0) ?? '?'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{student?.name ?? '—'}</p>
                        {req.message && (
                          <p className="text-xs text-gray-400 italic truncate mt-0.5">"{req.message}"</p>
                        )}
                      </div>
                      <StatusBadge status={req.status} />
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Confirmed sessions strip */}
        {sessions.length > 0 && (
          <div className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Confirmed Sessions</h2>
                <p className="card-description">{sessions.length} upcoming session{sessions.length !== 1 ? 's' : ''}</p>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 p-6">
              {sessions.map(s => (
                <div key={s.id} className="flex items-start gap-3 p-4 rounded-xl bg-brand-50 border border-brand-100">
                  <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center flex-shrink-0">
                    <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-brand-900">{s.studentName}</p>
                    <p className="text-xs text-brand-600 mt-0.5">{formatDate(s.slotDate)}</p>
                    <p className="text-xs text-brand-500 font-mono">{formatTime(s.slotStartTime)} – {formatTime(s.slotEndTime)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Request Modal */}
      <Modal open={open} onClose={() => setOpen(false)} title="Request a Session"
        description={selSlot ? `${formatDate(selSlot.date)} · ${formatTime(selSlot.startTime)} – ${formatTime(selSlot.endTime)}` : ''}
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button form="req-form" type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Submitting…' : 'Submit Request'}
            </button>
          </div>
        }
      >
        <form id="req-form" onSubmit={handleRequest} className="space-y-4">
          {error && <Alert type="error">{error}</Alert>}
          <div>
            <label className="field-label">Select student</label>
            <select className="input" value={form.studentId}
              onChange={e => setForm(f => ({ ...f, studentId: e.target.value }))} required>
              <option value="">Choose your child…</option>
              {students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="field-label">Note to teacher <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea className="input" rows={3} placeholder="Any context or requests for this session…"
              value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} />
          </div>
        </form>
      </Modal>
    </AppShell>
  )
}

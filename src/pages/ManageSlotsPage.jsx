import { useState, useEffect } from 'react'
import AppShell from '../components/layout/AppShell'
import StatusBadge from '../components/ui/StatusBadge'
import Modal from '../components/ui/Modal'
import Alert from '../components/ui/Alert'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { useAuth } from '../app/AuthContext'
import { subscribeToSlots, createSlot, updateSlot, deleteSlot } from '../services'
import { formatDate, formatTime } from '../utils/formatters'

const blank = { date: '', startTime: '', endTime: '', maxStudents: 1 }

export default function ManageSlotsPage() {
  const { user }  = useAuth()
  const [slots, setSlots]         = useState([])
  const [loading, setLoading]     = useState(true)
  const [open, setOpen]           = useState(false)
  const [editing, setEditing]     = useState(null)
  const [form, setForm]           = useState(blank)
  const [saving, setSaving]       = useState(false)
  const [error, setError]         = useState('')
  const [filterStatus, setFilter] = useState('all')

  useEffect(() => {
    const unsub = subscribeToSlots(d => { setSlots(d); setLoading(false) })
    return unsub
  }, [])

  const openCreate = () => { setEditing(null); setForm(blank); setError(''); setOpen(true) }
  const openEdit   = (s)  => { setEditing(s); setForm({ date: s.date, startTime: s.startTime, endTime: s.endTime, maxStudents: s.maxStudents }); setError(''); setOpen(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.date || !form.startTime || !form.endTime) { setError('All fields are required.'); return }
    if (form.startTime >= form.endTime) { setError('End time must be after start time.'); return }
    setSaving(true)
    try {
      editing
        ? await updateSlot(editing.id, { date: form.date, startTime: form.startTime, endTime: form.endTime, maxStudents: +form.maxStudents })
        : await createSlot({ date: form.date, startTime: form.startTime, endTime: form.endTime, maxStudents: +form.maxStudents }, user.uid)
      setOpen(false)
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  const handleDelete = async (s) => {
    if (!confirm(`Delete slot on ${formatDate(s.date)}?`)) return
    await deleteSlot(s.id)
  }

  const filtered = filterStatus === 'all' ? slots : slots.filter(s => s.status === filterStatus)

  const counts = {
    all:       slots.length,
    available: slots.filter(s => s.status === 'available').length,
    booked:    slots.filter(s => s.status === 'booked').length,
  }

  if (loading) return <AppShell><LoadingSpinner /></AppShell>

  return (
    <AppShell>
      <div className="space-y-5">

        <div className="page-header items-center">
          <div>
            <h1 className="page-title">Availability Slots</h1>
            <p className="page-subtitle">Create and manage tutoring time windows.</p>
          </div>
          <button onClick={openCreate} className="btn-primary flex-shrink-0">
            <PlusIcon className="w-4 h-4" /> New Slot
          </button>
        </div>

        {/* Filter tabs */}
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg w-fit">
          {[['all','All'], ['available','Available'], ['booked','Booked']].map(([v, l]) => (
            <button key={v} onClick={() => setFilter(v)}
              className={`px-3.5 py-1.5 rounded-md text-sm font-medium transition-all duration-150 ${
                filterStatus === v
                  ? 'bg-white text-gray-900 shadow-xs'
                  : 'text-gray-500 hover:text-gray-700'
              }`}>
              {l}
              <span className={`ml-1.5 text-2xs font-semibold px-1.5 py-0.5 rounded-full ${
                filterStatus === v ? 'bg-gray-100 text-gray-600' : 'bg-gray-200/60 text-gray-500'
              }`}>{counts[v]}</span>
            </button>
          ))}
        </div>

        <div className="card overflow-hidden">
          {filtered.length === 0 ? (
            <EmptyState
              title={filterStatus === 'all' ? 'No slots yet' : `No ${filterStatus} slots`}
              description="Create a slot so parents can submit session requests."
              action={filterStatus === 'all' && <button onClick={openCreate} className="btn-primary btn-sm">Create your first slot</button>}
            />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Time</th>
                  <th>Duration</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => {
                  const [sh, sm] = s.startTime.split(':').map(Number)
                  const [eh, em] = s.endTime.split(':').map(Number)
                  const mins = (eh * 60 + em) - (sh * 60 + sm)
                  return (
                    <tr key={s.id}>
                      <td className="font-primary">{formatDate(s.date)}</td>
                      <td className="font-mono text-xs">{formatTime(s.startTime)} – {formatTime(s.endTime)}</td>
                      <td className="text-gray-400">{mins} min</td>
                      <td>
                        <div className="flex items-center gap-2">
                          <div className="flex-1 max-w-[60px] h-1.5 bg-gray-100 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${s.currentBookingsCount >= s.maxStudents ? 'bg-gray-400' : 'bg-emerald-500'}`}
                              style={{ width: `${Math.min(100, (s.currentBookingsCount / s.maxStudents) * 100)}%` }}
                            />
                          </div>
                          <span className="text-xs text-gray-500 tabular-nums">{s.currentBookingsCount}/{s.maxStudents}</span>
                        </div>
                      </td>
                      <td><StatusBadge status={s.status} /></td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => openEdit(s)} disabled={s.status === 'booked'}
                            className="btn-secondary btn-xs disabled:opacity-40">
                            Edit
                          </button>
                          <button onClick={() => handleDelete(s)} disabled={s.status === 'booked'}
                            className="btn-outline-danger btn-xs disabled:opacity-40">
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Slot' : 'New Availability Slot'}
        description={editing ? 'Update the time window details.' : 'Add a new time window for parents to request.'}
        footer={
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button form="slot-form" type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Update slot' : 'Create slot'}
            </button>
          </div>
        }
      >
        <form id="slot-form" onSubmit={handleSave} className="space-y-4">
          {error && <Alert type="error">{error}</Alert>}
          <div>
            <label className="field-label">Date</label>
            <input type="date" className="input" value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="field-label">Start time</label>
              <input type="time" className="input" value={form.startTime}
                onChange={e => setForm(f => ({ ...f, startTime: e.target.value }))} required />
            </div>
            <div>
              <label className="field-label">End time</label>
              <input type="time" className="input" value={form.endTime}
                onChange={e => setForm(f => ({ ...f, endTime: e.target.value }))} required />
            </div>
          </div>
          <div>
            <label className="field-label">Max students</label>
            <input type="number" min={1} max={10} className="input" value={form.maxStudents}
              onChange={e => setForm(f => ({ ...f, maxStudents: e.target.value }))} required />
            <p className="field-hint">For MVP, keep this at 1 to prevent double-booking.</p>
          </div>
        </form>
      </Modal>
    </AppShell>
  )
}

const PlusIcon = ({ className }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
)

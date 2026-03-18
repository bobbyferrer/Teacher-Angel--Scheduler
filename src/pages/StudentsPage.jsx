import { useState, useEffect } from 'react'
import AppShell from '../components/layout/AppShell'
import Modal from '../components/ui/Modal'
import Alert from '../components/ui/Alert'
import EmptyState from '../components/ui/EmptyState'
import LoadingSpinner from '../components/ui/LoadingSpinner'
import { subscribeToAllStudents, createStudent, updateStudent, deleteStudent, subscribeToAllUsers } from '../services'
import { formatTimestamp } from '../utils/formatters'

const blank = { name: '', parentId: '', program: '', notes: '' }

export default function StudentsPage() {
  const [students, setStudents] = useState([])
  const [users,    setUsers]    = useState([])
  const [loading,  setLoading]  = useState(true)
  const [open,     setOpen]     = useState(false)
  const [editing,  setEditing]  = useState(null)
  const [form,     setForm]     = useState(blank)
  const [saving,   setSaving]   = useState(false)
  const [error,    setError]    = useState('')
  const [search,   setSearch]   = useState('')

  useEffect(() => {
    let n = 0
    const check = () => { if (++n === 2) setLoading(false) }
    const u1 = subscribeToAllStudents(d => { setStudents(d); check() })
    const u2 = subscribeToAllUsers(d    => { setUsers(d);    check() })
    return () => { u1(); u2() }
  }, [])

  const parents = users.filter(u => u.role === 'parent')

  const openCreate = () => { setEditing(null); setForm(blank); setError(''); setOpen(true) }
  const openEdit   = s  => { setEditing(s); setForm({ name: s.name, parentId: s.parentId, program: s.program ?? '', notes: s.notes ?? '' }); setError(''); setOpen(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.name.trim() || !form.parentId) { setError('Name and parent are required.'); return }
    setSaving(true)
    try {
      editing
        ? await updateStudent(editing.id, { name: form.name.trim(), parentId: form.parentId, program: form.program, notes: form.notes })
        : await createStudent({ name: form.name.trim(), parentId: form.parentId, program: form.program, notes: form.notes })
      setOpen(false)
    } catch (err) { setError(err.message) }
    finally { setSaving(false) }
  }

  const handleDelete = async s => {
    if (!confirm(`Remove "${s.name}"? This cannot be undone.`)) return
    await deleteStudent(s.id)
  }

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <AppShell><LoadingSpinner /></AppShell>

  return (
    <AppShell>
      <div className="space-y-5">

        <div className="page-header items-center">
          <div>
            <h1 className="page-title">Students</h1>
            <p className="page-subtitle">{students.length} enrolled student{students.length !== 1 ? 's' : ''}.</p>
          </div>
          <button onClick={openCreate} className="btn-primary flex-shrink-0">
            <PlusIcon className="w-4 h-4" /> Add Student
          </button>
        </div>

        {/* Search */}
        {students.length > 0 && (
          <div className="relative max-w-sm">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
            <input
              type="search" placeholder="Search students…" value={search}
              onChange={e => setSearch(e.target.value)}
              className="input pl-9"
            />
          </div>
        )}

        <div className="card overflow-hidden">
          {filtered.length === 0 ? (
            <EmptyState
              title={search ? 'No students match' : 'No students yet'}
              description={search ? 'Try a different name.' : 'Add students and assign them to parent accounts.'}
              action={!search && <button onClick={openCreate} className="btn-primary btn-sm">Add first student</button>}
            />
          ) : (
            <table className="table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Parent</th>
                  <th>Program</th>
                  <th>Notes</th>
                  <th>Added</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(s => {
                  const parent = users.find(u => u.uid === s.parentId)
                  return (
                    <tr key={s.id}>
                      <td>
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-brand-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-bold text-brand-700">{s.name.charAt(0)}</span>
                          </div>
                          <span className="font-semibold text-gray-900 text-sm">{s.name}</span>
                        </div>
                      </td>
                      <td>{parent?.name ?? <span className="text-gray-400">—</span>}</td>
                      <td>
                        {s.program
                          ? <span className="badge bg-gray-100 text-gray-600 border-gray-200">{s.program}</span>
                          : <span className="text-gray-300">—</span>
                        }
                      </td>
                      <td className="text-gray-400 max-w-[200px] truncate text-xs">{s.notes || '—'}</td>
                      <td className="text-gray-400 text-xs">{formatTimestamp(s.createdAt)}</td>
                      <td className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button onClick={() => openEdit(s)} className="btn-secondary btn-xs">Edit</button>
                          <button onClick={() => handleDelete(s)} className="btn-outline-danger btn-xs">Remove</button>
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

      <Modal open={open} onClose={() => setOpen(false)}
        title={editing ? 'Edit Student' : 'Add Student'}
        description={editing ? 'Update student details.' : 'Create a new student and assign to a parent.'}
        footer={
          <div className="flex justify-end gap-3">
            <button onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button form="student-form" type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : editing ? 'Update' : 'Add Student'}
            </button>
          </div>
        }
      >
        <form id="student-form" onSubmit={handleSave} className="space-y-4">
          {error && <Alert type="error">{error}</Alert>}
          <div>
            <label className="field-label">Full name</label>
            <input type="text" className="input" placeholder="e.g. Anna Santos" value={form.name}
              onChange={e => setForm(f => ({ ...f, name: e.target.value }))} required autoFocus />
          </div>
          <div>
            <label className="field-label">Parent / Guardian</label>
            <select className="input" value={form.parentId}
              onChange={e => setForm(f => ({ ...f, parentId: e.target.value }))} required>
              <option value="">Select a parent…</option>
              {parents.map(p => <option key={p.uid} value={p.uid}>{p.name} — {p.email}</option>)}
            </select>
            {parents.length === 0 && (
              <p className="field-hint text-amber-600">No parent accounts found. Add them in Firebase Auth first.</p>
            )}
          </div>
          <div>
            <label className="field-label">Program <span className="text-gray-400 font-normal">(optional)</span></label>
            <input type="text" className="input" placeholder="e.g. Math, Reading, Science" value={form.program}
              onChange={e => setForm(f => ({ ...f, program: e.target.value }))} />
          </div>
          <div>
            <label className="field-label">Notes <span className="text-gray-400 font-normal">(optional)</span></label>
            <textarea className="input" rows={2} placeholder="Any notes about this student…" value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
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

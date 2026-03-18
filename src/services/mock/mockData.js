// ─── Seed data for UI preview (no Firebase needed) ────────────────────────────

export const MOCK_USERS = [
  { uid: 'admin-1',  name: 'Teacher Angel', email: 'admin@angel.com',  role: 'admin'  },
  { uid: 'parent-1', name: 'Maria Santos',  email: 'maria@example.com', role: 'parent' },
  { uid: 'parent-2', name: 'Jose Reyes',    email: 'jose@example.com',  role: 'parent' },
]

export const MOCK_STUDENTS = [
  { id: 'student-1', name: 'Anna Santos',   parentId: 'parent-1', program: 'Math',    notes: 'Strong in arithmetic', createdAt: { toDate: () => new Date('2025-06-01') } },
  { id: 'student-2', name: 'Miguel Santos', parentId: 'parent-1', program: 'Reading', notes: '',                     createdAt: { toDate: () => new Date('2025-06-02') } },
  { id: 'student-3', name: 'Carlo Reyes',   parentId: 'parent-2', program: 'Science', notes: 'Needs extra help',     createdAt: { toDate: () => new Date('2025-06-03') } },
]

export const MOCK_SLOTS = [
  { id: 'slot-1', date: '2025-07-07', startTime: '09:00', endTime: '10:00', status: 'available', maxStudents: 1, currentBookingsCount: 0, createdBy: 'admin-1', createdAt: { toDate: () => new Date() } },
  { id: 'slot-2', date: '2025-07-07', startTime: '10:00', endTime: '11:00', status: 'available', maxStudents: 1, currentBookingsCount: 0, createdBy: 'admin-1', createdAt: { toDate: () => new Date() } },
  { id: 'slot-3', date: '2025-07-08', startTime: '09:00', endTime: '10:00', status: 'booked',    maxStudents: 1, currentBookingsCount: 1, createdBy: 'admin-1', createdAt: { toDate: () => new Date() } },
  { id: 'slot-4', date: '2025-07-08', startTime: '14:00', endTime: '15:00', status: 'available', maxStudents: 1, currentBookingsCount: 0, createdBy: 'admin-1', createdAt: { toDate: () => new Date() } },
  { id: 'slot-5', date: '2025-07-09', startTime: '09:00', endTime: '10:00', status: 'available', maxStudents: 1, currentBookingsCount: 0, createdBy: 'admin-1', createdAt: { toDate: () => new Date() } },
]

export const MOCK_REQUESTS = [
  { id: 'req-1', parentId: 'parent-1', studentId: 'student-1', slotId: 'slot-3', status: 'approved', message: 'Anna is ready for July!',        createdAt: { toDate: () => new Date('2025-06-20') }, reviewedAt: { toDate: () => new Date('2025-06-21') }, reviewedBy: 'admin-1' },
  { id: 'req-2', parentId: 'parent-1', studentId: 'student-2', slotId: 'slot-1', status: 'pending',  message: 'Miguel loves morning slots.',     createdAt: { toDate: () => new Date('2025-06-25') }, reviewedAt: null, reviewedBy: null },
  { id: 'req-3', parentId: 'parent-2', studentId: 'student-3', slotId: 'slot-2', status: 'pending',  message: '',                               createdAt: { toDate: () => new Date('2025-06-26') }, reviewedAt: null, reviewedBy: null },
  { id: 'req-4', parentId: 'parent-2', studentId: 'student-3', slotId: 'slot-4', status: 'rejected', message: 'Hoping for an afternoon slot.',   createdAt: { toDate: () => new Date('2025-06-18') }, reviewedAt: { toDate: () => new Date('2025-06-19') }, reviewedBy: 'admin-1' },
]

export const MOCK_SESSIONS = [
  { id: 'sess-1', studentId: 'student-1', parentId: 'parent-1', slotId: 'slot-3', approvedBy: 'admin-1', status: 'confirmed', studentName: 'Anna Santos', parentName: 'Maria Santos', slotDate: '2025-07-08', slotStartTime: '09:00', slotEndTime: '10:00', createdAt: { toDate: () => new Date('2025-06-21') } },
]

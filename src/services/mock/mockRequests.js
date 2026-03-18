import { requestsStore, slotsStore, studentsStore, usersStore, sessionsStore } from './mockStore'

export const createRequest = async (data, parentId) => {
  const slot = slotsStore.find(data.slotId)
  if (!slot) throw new Error('Slot not found.')
  if (slot.status !== 'available') throw new Error('This slot is no longer available.')

  return requestsStore.add({ ...data, parentId, status: 'pending', reviewedAt: null, reviewedBy: null })
}

export const approveRequest = async (requestId, adminUid) => {
  const request = requestsStore.find(requestId)
  if (!request) throw new Error('Request not found.')
  if (request.status !== 'pending') throw new Error('Request is no longer pending.')

  const slot = slotsStore.find(request.slotId)
  if (!slot) throw new Error('Slot not found.')
  if (slot.status !== 'available') throw new Error('This slot has already been booked.')

  const student = studentsStore.find(request.studentId)
  const parentArr = usersStore.getAll()
  const parent = parentArr.find((u) => u.uid === request.parentId)

  // Atomic-ish: update all three collections
  requestsStore.update(requestId, {
    status: 'approved',
    reviewedAt: { toDate: () => new Date() },
    reviewedBy: adminUid,
  })

  slotsStore.update(request.slotId, {
    status: 'booked',
    currentBookingsCount: (slot.currentBookingsCount || 0) + 1,
  })

  sessionsStore.add({
    studentId: request.studentId,
    parentId: request.parentId,
    slotId: request.slotId,
    requestId,
    approvedBy: adminUid,
    status: 'confirmed',
    studentName: student?.name || '',
    parentName: parent?.name || '',
    slotDate: slot.date,
    slotStartTime: slot.startTime,
    slotEndTime: slot.endTime,
  })
}

export const rejectRequest = async (requestId, adminUid) => {
  const request = requestsStore.find(requestId)
  if (!request) throw new Error('Request not found.')
  requestsStore.update(requestId, {
    status: 'rejected',
    reviewedAt: { toDate: () => new Date() },
    reviewedBy: adminUid,
  })
}

export const subscribeToAllRequests = (callback) =>
  requestsStore.subscribe((items) => callback([...items].sort((a, b) => b.id.localeCompare(a.id))))

export const subscribeToParentRequests = (parentId, callback) =>
  requestsStore.subscribe((items) =>
    callback(items.filter((r) => r.parentId === parentId).sort((a, b) => b.id.localeCompare(a.id)))
  )

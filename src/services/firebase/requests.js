import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
  runTransaction,
} from 'firebase/firestore'
import { db } from './config'

const requestsRef = () => collection(db, 'schedule_requests')

export const createRequest = async (data, parentId) => {
  // Verify slot is still available before creating request
  const slotSnap = await getDoc(doc(db, 'availability_slots', data.slotId))
  if (!slotSnap.exists()) throw new Error('Slot not found.')
  const slot = slotSnap.data()
  if (slot.status !== 'available') throw new Error('This slot is no longer available.')

  return addDoc(requestsRef(), {
    ...data,
    parentId,
    status: 'pending',
    createdAt: serverTimestamp(),
    reviewedAt: null,
    reviewedBy: null,
  })
}

export const approveRequest = async (requestId, adminUid) => {
  const requestRef = doc(db, 'schedule_requests', requestId)

  await runTransaction(db, async (transaction) => {
    const requestSnap = await transaction.get(requestRef)
    if (!requestSnap.exists()) throw new Error('Request not found.')
    const request = requestSnap.data()
    if (request.status !== 'pending') throw new Error('Request is no longer pending.')

    const slotRef = doc(db, 'availability_slots', request.slotId)
    const slotSnap = await transaction.get(slotRef)
    if (!slotSnap.exists()) throw new Error('Slot not found.')
    const slot = slotSnap.data()
    if (slot.status !== 'available') throw new Error('This slot has already been booked.')

    const sessionRef = doc(collection(db, 'confirmed_sessions'))

    // Get student name for denormalization
    const studentSnap = await transaction.get(doc(db, 'students', request.studentId))
    const studentName = studentSnap.exists() ? studentSnap.data().name : ''

    // Get parent name
    const parentSnap = await transaction.get(doc(db, 'users', request.parentId))
    const parentName = parentSnap.exists() ? parentSnap.data().name : ''

    transaction.update(requestRef, {
      status: 'approved',
      reviewedAt: serverTimestamp(),
      reviewedBy: adminUid,
    })

    transaction.update(slotRef, {
      status: 'booked',
      currentBookingsCount: (slot.currentBookingsCount || 0) + 1,
    })

    transaction.set(sessionRef, {
      studentId: request.studentId,
      parentId: request.parentId,
      slotId: request.slotId,
      requestId,
      approvedBy: adminUid,
      status: 'confirmed',
      studentName,
      parentName,
      slotDate: slot.date,
      slotStartTime: slot.startTime,
      slotEndTime: slot.endTime,
      createdAt: serverTimestamp(),
    })
  })
}

export const rejectRequest = async (requestId, adminUid) => {
  await updateDoc(doc(db, 'schedule_requests', requestId), {
    status: 'rejected',
    reviewedAt: serverTimestamp(),
    reviewedBy: adminUid,
  })
}

export const subscribeToAllRequests = (callback) => {
  const q = query(requestsRef(), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

export const subscribeToParentRequests = (parentId, callback) => {
  const q = query(
    requestsRef(),
    where('parentId', '==', parentId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

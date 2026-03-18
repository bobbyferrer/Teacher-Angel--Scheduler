import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './config'

const slotsRef = () => collection(db, 'availability_slots')

export const createSlot = (data, adminUid) =>
  addDoc(slotsRef(), {
    ...data,
    status: 'available',
    currentBookingsCount: 0,
    maxStudents: data.maxStudents || 1,
    createdBy: adminUid,
    createdAt: serverTimestamp(),
  })

export const updateSlot = (id, data) =>
  updateDoc(doc(db, 'availability_slots', id), data)

export const deleteSlot = (id) =>
  deleteDoc(doc(db, 'availability_slots', id))

export const subscribeToSlots = (callback) => {
  const q = query(slotsRef(), orderBy('date', 'asc'), orderBy('startTime', 'asc'))
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

export const subscribeToAvailableSlots = (callback) => {
  const q = query(
    slotsRef(),
    where('status', '==', 'available'),
    orderBy('date', 'asc'),
    orderBy('startTime', 'asc')
  )
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from './config'

const studentsRef = () => collection(db, 'students')

export const createStudent = (data) =>
  addDoc(studentsRef(), {
    ...data,
    createdAt: serverTimestamp(),
  })

export const updateStudent = (id, data) =>
  updateDoc(doc(db, 'students', id), data)

export const deleteStudent = (id) =>
  deleteDoc(doc(db, 'students', id))

export const subscribeToAllStudents = (callback) => {
  const q = query(studentsRef(), orderBy('name', 'asc'))
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

export const subscribeToParentStudents = (parentId, callback) => {
  const q = query(
    studentsRef(),
    where('parentId', '==', parentId),
    orderBy('name', 'asc')
  )
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

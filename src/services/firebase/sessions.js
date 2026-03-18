import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
} from 'firebase/firestore'
import { db } from './config'

const sessionsRef = () => collection(db, 'confirmed_sessions')

export const subscribeToAllSessions = (callback) => {
  const q = query(sessionsRef(), orderBy('createdAt', 'desc'))
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

export const subscribeToParentSessions = (parentId, callback) => {
  const q = query(
    sessionsRef(),
    where('parentId', '==', parentId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

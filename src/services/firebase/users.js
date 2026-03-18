import {
  collection,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore'
import { db } from './config'

export const subscribeToAllUsers = (callback) => {
  const q = query(collection(db, 'users'), orderBy('name', 'asc'))
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
  })
}

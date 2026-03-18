/**
 * mockStore.js — reactive in-memory store that mimics Firestore's onSnapshot.
 * All mutations update state and notify all active listeners immediately.
 */
import { MOCK_USERS, MOCK_STUDENTS, MOCK_SLOTS, MOCK_REQUESTS, MOCK_SESSIONS } from './mockData'

function makeStore(initial) {
  let items = initial.map((i) => ({ ...i }))
  const listeners = new Set()

  const notify = () => listeners.forEach((fn) => fn([...items]))

  return {
    getAll: () => [...items],
    subscribe: (fn) => {
      listeners.add(fn)
      fn([...items])                      // emit immediately like onSnapshot
      return () => listeners.delete(fn)   // unsubscribe
    },
    add: (item) => {
      const newItem = { ...item, id: `mock-${Date.now()}-${Math.random().toString(36).slice(2)}`, createdAt: { toDate: () => new Date() } }
      items.push(newItem)
      notify()
      return newItem
    },
    update: (id, data) => {
      items = items.map((i) => i.id === id ? { ...i, ...data } : i)
      notify()
    },
    remove: (id) => {
      items = items.filter((i) => i.id !== id)
      notify()
    },
    find: (id) => items.find((i) => i.id === id),
  }
}

export const usersStore    = makeStore(MOCK_USERS.map((u) => ({ ...u, id: u.uid })))
export const studentsStore = makeStore(MOCK_STUDENTS)
export const slotsStore    = makeStore(MOCK_SLOTS)
export const requestsStore = makeStore(MOCK_REQUESTS)
export const sessionsStore = makeStore(MOCK_SESSIONS)

/**
 * mockAuth.js — fake Firebase Auth + user profile lookup.
 * Login with any of the seeded emails using password "password".
 */
import { MOCK_USERS } from './mockData'

let currentUser = null
const authListeners = new Set()

const notifyAuth = () => authListeners.forEach((fn) => fn(currentUser))

export const loginWithEmail = async (email, password) => {
  await delay(400)
  if (password !== 'password') throw new Error('Incorrect password. (Mock: use "password")')
  const user = MOCK_USERS.find((u) => u.email === email)
  if (!user) throw new Error('No user found with that email.')
  currentUser = { uid: user.uid, email: user.email }
  notifyAuth()
  return { user: currentUser }
}

export const logout = async () => {
  await delay(200)
  currentUser = null
  notifyAuth()
}

export const getUserProfile = async (uid) => {
  await delay(100)
  return MOCK_USERS.find((u) => u.uid === uid) || null
}

export const onAuthChange = (fn) => {
  authListeners.add(fn)
  // Simulate async auth state check
  setTimeout(() => fn(currentUser), 50)
  return () => authListeners.delete(fn)
}

export const createUserProfile = async () => {}

const delay = (ms) => new Promise((r) => setTimeout(r, ms))

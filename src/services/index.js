/**
 * Service switcher — set VITE_USE_MOCK=true to skip Firebase entirely.
 * All app code imports from this file.
 */

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

// ── Auth ──────────────────────────────────────────────────────────────────────
import * as firebaseAuth from './firebase/auth.js'
import * as mockAuth     from './mock/mockAuth.js'
const authSvc = USE_MOCK ? mockAuth : firebaseAuth
export const loginWithEmail    = (...a) => authSvc.loginWithEmail(...a)
export const logout            = (...a) => authSvc.logout(...a)
export const getUserProfile    = (...a) => authSvc.getUserProfile(...a)
export const onAuthChange      = (...a) => authSvc.onAuthChange(...a)
export const createUserProfile = (...a) => authSvc.createUserProfile(...a)

// ── Slots ─────────────────────────────────────────────────────────────────────
import * as firebaseSlots from './firebase/slots.js'
import * as mockSlots     from './mock/mockSlots.js'
const slotsSvc = USE_MOCK ? mockSlots : firebaseSlots
export const createSlot              = (...a) => slotsSvc.createSlot(...a)
export const updateSlot              = (...a) => slotsSvc.updateSlot(...a)
export const deleteSlot              = (...a) => slotsSvc.deleteSlot(...a)
export const subscribeToSlots        = (...a) => slotsSvc.subscribeToSlots(...a)
export const subscribeToAvailableSlots = (...a) => slotsSvc.subscribeToAvailableSlots(...a)

// ── Students ──────────────────────────────────────────────────────────────────
import * as firebaseStudents from './firebase/students.js'
import * as mockStudents     from './mock/mockStudents.js'
const studentsSvc = USE_MOCK ? mockStudents : firebaseStudents
export const createStudent            = (...a) => studentsSvc.createStudent(...a)
export const updateStudent            = (...a) => studentsSvc.updateStudent(...a)
export const deleteStudent            = (...a) => studentsSvc.deleteStudent(...a)
export const subscribeToAllStudents   = (...a) => studentsSvc.subscribeToAllStudents(...a)
export const subscribeToParentStudents = (...a) => studentsSvc.subscribeToParentStudents(...a)

// ── Requests ──────────────────────────────────────────────────────────────────
import * as firebaseRequests from './firebase/requests.js'
import * as mockRequests     from './mock/mockRequests.js'
const requestsSvc = USE_MOCK ? mockRequests : firebaseRequests
export const createRequest           = (...a) => requestsSvc.createRequest(...a)
export const approveRequest          = (...a) => requestsSvc.approveRequest(...a)
export const rejectRequest           = (...a) => requestsSvc.rejectRequest(...a)
export const subscribeToAllRequests  = (...a) => requestsSvc.subscribeToAllRequests(...a)
export const subscribeToParentRequests = (...a) => requestsSvc.subscribeToParentRequests(...a)

// ── Sessions ──────────────────────────────────────────────────────────────────
import * as firebaseSessions from './firebase/sessions.js'
import * as mockSessions     from './mock/mockSessions.js'
const sessionsSvc = USE_MOCK ? mockSessions : firebaseSessions
export const subscribeToAllSessions    = (...a) => sessionsSvc.subscribeToAllSessions(...a)
export const subscribeToParentSessions = (...a) => sessionsSvc.subscribeToParentSessions(...a)

// ── Users ─────────────────────────────────────────────────────────────────────
import * as firebaseUsers from './firebase/users.js'
import * as mockUsers     from './mock/mockUsers.js'
const usersSvc = USE_MOCK ? mockUsers : firebaseUsers
export const subscribeToAllUsers = (...a) => usersSvc.subscribeToAllUsers(...a)

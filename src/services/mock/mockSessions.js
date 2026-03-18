import { sessionsStore } from './mockStore'

export const subscribeToAllSessions = (callback) =>
  sessionsStore.subscribe((items) => callback([...items]))

export const subscribeToParentSessions = (parentId, callback) =>
  sessionsStore.subscribe((items) => callback(items.filter((s) => s.parentId === parentId)))

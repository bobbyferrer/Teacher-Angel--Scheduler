import { usersStore } from './mockStore'

export const subscribeToAllUsers = (callback) =>
  usersStore.subscribe((items) => callback([...items].sort((a, b) => (a.name || '').localeCompare(b.name || ''))))

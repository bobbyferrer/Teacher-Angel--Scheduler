import { slotsStore } from './mockStore'

export const createSlot = async (data, adminUid) => {
  return slotsStore.add({ ...data, status: 'available', currentBookingsCount: 0, createdBy: adminUid })
}

export const updateSlot = async (id, data) => slotsStore.update(id, data)

export const deleteSlot = async (id) => slotsStore.remove(id)

export const subscribeToSlots = (callback) =>
  slotsStore.subscribe((items) =>
    callback([...items].sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime)))
  )

export const subscribeToAvailableSlots = (callback) =>
  slotsStore.subscribe((items) =>
    callback(
      items
        .filter((s) => s.status === 'available')
        .sort((a, b) => a.date.localeCompare(b.date) || a.startTime.localeCompare(b.startTime))
    )
  )

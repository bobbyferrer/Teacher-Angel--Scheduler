import { studentsStore } from './mockStore'

export const createStudent  = async (data) => studentsStore.add(data)
export const updateStudent  = async (id, data) => studentsStore.update(id, data)
export const deleteStudent  = async (id) => studentsStore.remove(id)

export const subscribeToAllStudents = (callback) =>
  studentsStore.subscribe((items) => callback([...items].sort((a, b) => a.name.localeCompare(b.name))))

export const subscribeToParentStudents = (parentId, callback) =>
  studentsStore.subscribe((items) =>
    callback(items.filter((s) => s.parentId === parentId).sort((a, b) => a.name.localeCompare(b.name)))
  )

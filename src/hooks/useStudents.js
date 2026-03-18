import { useEffect, useState } from 'react'
import { subscribeToAllStudents, subscribeToParentStudents } from '../services/firebase/students'

export const useAllStudents = () => {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const unsub = subscribeToAllStudents((data) => { setStudents(data); setLoading(false) })
    return unsub
  }, [])
  return { students, loading }
}

export const useParentStudents = (parentId) => {
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!parentId) return
    const unsub = subscribeToParentStudents(parentId, (data) => { setStudents(data); setLoading(false) })
    return unsub
  }, [parentId])
  return { students, loading }
}

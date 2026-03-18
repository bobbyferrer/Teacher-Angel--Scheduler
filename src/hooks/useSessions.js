import { useEffect, useState } from 'react'
import { subscribeToAllSessions, subscribeToParentSessions } from '../services/firebase/sessions'

export const useAllSessions = () => {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const unsub = subscribeToAllSessions((data) => { setSessions(data); setLoading(false) })
    return unsub
  }, [])
  return { sessions, loading }
}

export const useParentSessions = (parentId) => {
  const [sessions, setSessions] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!parentId) return
    const unsub = subscribeToParentSessions(parentId, (data) => { setSessions(data); setLoading(false) })
    return unsub
  }, [parentId])
  return { sessions, loading }
}

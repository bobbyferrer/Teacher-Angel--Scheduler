import { useEffect, useState } from 'react'
import { subscribeToAllRequests, subscribeToParentRequests } from '../services/firebase/requests'

export const useAllRequests = () => {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const unsub = subscribeToAllRequests((data) => { setRequests(data); setLoading(false) })
    return unsub
  }, [])
  return { requests, loading }
}

export const useParentRequests = (parentId) => {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    if (!parentId) return
    const unsub = subscribeToParentRequests(parentId, (data) => { setRequests(data); setLoading(false) })
    return unsub
  }, [parentId])
  return { requests, loading }
}

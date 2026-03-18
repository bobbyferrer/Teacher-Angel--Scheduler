import { useEffect, useState } from 'react'
import { subscribeToSlots, subscribeToAvailableSlots } from '../services/firebase/slots'

export const useAllSlots = () => {
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const unsub = subscribeToSlots((data) => { setSlots(data); setLoading(false) })
    return unsub
  }, [])
  return { slots, loading }
}

export const useAvailableSlots = () => {
  const [slots, setSlots] = useState([])
  const [loading, setLoading] = useState(true)
  useEffect(() => {
    const unsub = subscribeToAvailableSlots((data) => { setSlots(data); setLoading(false) })
    return unsub
  }, [])
  return { slots, loading }
}

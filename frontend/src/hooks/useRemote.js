import { useEffect, useState, useCallback } from 'react'

export function useRemote(loader) {
  const [data,setData] = useState(null)
  const [loading,setLoading] = useState(true)
  const [error,setError] = useState('')
  const [version,setVersion] = useState(0)
  const refresh = useCallback(() => setVersion(v=>v+1),[])
  useEffect(() => {
    const controller = new AbortController()
    const signal = controller.signal
    async function load() {
      setLoading(true)
      setError('')
      try {
        const result = await loader(signal)
        if (!signal.aborted) setData(result)
      } catch (err) {
        if (!signal.aborted) setError(err.message || 'Unable to connect')
      } finally {
        if (!signal.aborted) setLoading(false)
      }
    }
    load()
    return () => controller.abort()
  },[loader,version])
  return {data,loading,error,refresh}
}

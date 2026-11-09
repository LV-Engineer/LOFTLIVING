import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

import { fetchSupportRequests } from '@/api/support'
import { REFRESH_INTERVAL_MS } from '@/lib/constants'
import type { SupportRequest } from '@/types/support'

type SupportState = {
  requests: SupportRequest[]
  loading: boolean
  reload: () => void
}

export const useSupport = (): SupportState => {
  const [requests, setRequests] = useState<SupportRequest[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    fetchSupportRequests()
      .then(setRequests)
      .catch(() => toast.error('Не вдалося завантажити звернення'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(reload, [reload])

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') fetchSupportRequests().then(setRequests).catch(() => undefined)
    }
    const timer = setInterval(refresh, REFRESH_INTERVAL_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return { requests, loading, reload }
}

import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

import { fetchOrders } from '@/api/orders'
import { REFRESH_INTERVAL_MS } from '@/lib/constants'
import type { Order } from '@/types/order'

type OrdersState = {
  orders: Order[]
  loading: boolean
  reload: () => void
}

export const useOrders = (): OrdersState => {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    fetchOrders()
      .then(setOrders)
      .catch(() => toast.error('Не вдалося завантажити замовлення'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(reload, [reload])

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') fetchOrders().then(setOrders).catch(() => undefined)
    }
    const timer = setInterval(refresh, REFRESH_INTERVAL_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return { orders, loading, reload }
}

import type { MapView, MiniOrder, Warehouse } from '@/miniapp/types'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number) {
    super(`Request failed: ${status}`)
    this.status = status
  }
}

const request = async <T>(path: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(`/api/app${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      'X-Telegram-Init-Data': window.Telegram?.WebApp.initData ?? '',
    },
  })
  if (!response.ok) throw new ApiError(response.status)
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T)
}

export const fetchOrder = (): Promise<MiniOrder> => request('/order')

export const fetchWarehouses = (view: MapView): Promise<Warehouse[]> =>
  request(`/warehouses?south=${view.south}&west=${view.west}&north=${view.north}&east=${view.east}`)

export const chooseDelivery = (warehouseRef: string): Promise<void> =>
  request('/delivery', { method: 'POST', body: JSON.stringify({ warehouseRef }) })

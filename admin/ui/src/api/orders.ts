import type { Order, OrderStatus } from '@/types/order'

export class TakeConflictError extends Error {}

export const fetchOrders = async (): Promise<Order[]> => {
  const response = await fetch('/api/orders')
  if (!response.ok) throw new Error(`Orders request failed: ${response.status}`)
  return response.json()
}

export class StatusConflictError extends Error {}

export const changeStatus = async (id: string, status: OrderStatus): Promise<void> => {
  const response = await fetch(`/api/orders/${id}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (response.status === 409) throw new StatusConflictError()
  if (!response.ok) throw new Error(`Status request failed: ${response.status}`)
}

export const takeOrder = async (id: string): Promise<void> => {
  const response = await fetch(`/api/orders/${id}/take`, { method: 'POST' })
  if (response.status === 409) throw new TakeConflictError()
  if (!response.ok) throw new Error(`Take request failed: ${response.status}`)
}

export class WeightConflictError extends Error {}

export const setParcelWeight = async (id: string, weight: number): Promise<void> => {
  const response = await fetch(`/api/orders/${id}/weight`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ weight }),
  })
  if (response.status === 409) throw new WeightConflictError()
  if (!response.ok) throw new Error(`Weight request failed: ${response.status}`)
}

export class PriceConflictError extends Error {}

export const setPrice = async (id: string, price: number): Promise<void> => {
  const response = await fetch(`/api/orders/${id}/price`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ price }),
  })
  if (response.status === 409) throw new PriceConflictError()
  if (!response.ok) throw new Error(`Price request failed: ${response.status}`)
}

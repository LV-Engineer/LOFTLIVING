import { STATUS_CODES } from '@/lib/statuses'
import { SUPPORT_STATUS_CODES } from '@/lib/supportMeta'
import type { Order } from '@/types/order'
import type { SupportRequest } from '@/types/support'

export type SortKey = 'status' | 'createdAt'
export type SortDirection = 'asc' | 'desc'
export type Sort = { key: SortKey; direction: SortDirection }

export const DEFAULT_SORT: Sort = { key: 'createdAt', direction: 'desc' }

const DEFAULT_DIRECTIONS: Record<SortKey, SortDirection> = { status: 'asc', createdAt: 'desc' }

export const nextSort = (current: Sort, key: SortKey): Sort => {
  if (current.key !== key) return { key, direction: DEFAULT_DIRECTIONS[key] }
  return { key, direction: current.direction === 'asc' ? 'desc' : 'asc' }
}

const sortBy = <T extends { createdAt: string }>(items: T[], sort: Sort, statusRank: (item: T) => number): T[] => {
  const sign = sort.direction === 'asc' ? 1 : -1
  const primary = (a: T, b: T) => (sort.key === 'status' ? statusRank(a) - statusRank(b) : a.createdAt.localeCompare(b.createdAt))
  return [...items].sort((a, b) => sign * primary(a, b) || b.createdAt.localeCompare(a.createdAt))
}

export const sortOrders = (orders: Order[], sort: Sort): Order[] =>
  sortBy(orders, sort, (order) => STATUS_CODES.indexOf(order.status))

export const sortRequests = (requests: SupportRequest[], sort: Sort): SupportRequest[] =>
  sortBy(requests, sort, (request) => SUPPORT_STATUS_CODES.indexOf(request.status))

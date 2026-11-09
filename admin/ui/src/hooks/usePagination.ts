import { useState } from 'react'

type Pagination<T> = {
  page: number
  pageCount: number
  pageItems: T[]
  setPage: (page: number) => void
}

export const usePagination = <T,>(items: T[], pageSize: number, resetKey: string): Pagination<T> => {
  const [state, setState] = useState({ page: 1, key: resetKey })
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize))
  const requested = state.key === resetKey ? state.page : 1
  const page = Math.min(requested, pageCount)
  return {
    page,
    pageCount,
    pageItems: items.slice((page - 1) * pageSize, page * pageSize),
    setPage: (next) => setState({ page: next, key: resetKey }),
  }
}

import { LayoutGrid } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { SupportConflictError, changeSupportStatus } from '@/api/support'

import { SupportSheet } from '@/components/SupportSheet'
import { SupportTable } from '@/components/SupportTable'
import { IconLabel } from '@/components/IconLabel'
import { Pagination } from '@/components/Pagination'
import { SearchInput } from '@/components/SearchInput'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useIdentity } from '@/hooks/useIdentity'
import { usePagination } from '@/hooks/usePagination'
import { useSupport } from '@/hooks/useSupport'
import { PAGE_SIZE } from '@/lib/constants'
import { DEFAULT_SORT, nextSort, sortRequests, type Sort, type SortKey } from '@/lib/sorting'
import { SUPPORT_STATUSES, SUPPORT_STATUS_CODES, SUPPORT_TOPICS, SUPPORT_TOPIC_CODES } from '@/lib/supportMeta'
import type { SupportRequest, SupportStatus } from '@/types/support'

const ALL = 'all'

const STATUS_ITEMS = [
  { value: ALL, label: 'Усі статуси', icon: null },
  ...SUPPORT_STATUS_CODES.map((code) => ({ value: code, label: SUPPORT_STATUSES[code].label, icon: SUPPORT_STATUSES[code].icon })),
]

const TOPIC_ITEMS = [
  { value: ALL, label: 'Усі теми', icon: LayoutGrid },
  ...SUPPORT_TOPIC_CODES.map((code) => ({ value: code, label: SUPPORT_TOPICS[code].label, icon: SUPPORT_TOPICS[code].icon })),
]

export const SupportPage = () => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string>(ALL)
  const [topic, setTopic] = useState<string>(ALL)
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { requests: allRequests, loading, reload } = useSupport()
  const identity = useIdentity()
  const selected = allRequests.find((request) => request.id === selectedId) ?? null

  const handleChangeStatus = async (request: SupportRequest, next: SupportStatus) => {
    try {
      await changeSupportStatus(request.id, next)
      toast.success(`Статус звернення ${request.id.slice(0, 8)} змінено`)
    } catch (error) {
      toast.error(error instanceof SupportConflictError ? 'Статус змінити не вдалося' : 'Помилка зміни статусу')
    } finally {
      reload()
    }
  }

  const requests = useMemo(() => {
    const query = search.trim().toLowerCase()
    return sortRequests(allRequests, sort).filter((request) => {
      if (status !== ALL && request.status !== status) return false
      if (topic !== ALL && request.topic !== topic) return false
      if (!query) return true
      return (
        request.id.startsWith(query) ||
        request.orderNumber?.toLowerCase() === query ||
        request.contact.toLowerCase().includes(query)
      )
    })
  }, [allRequests, search, status, topic, sort])

  const { page, pageCount, pageItems, setPage } = usePagination(
    requests,
    PAGE_SIZE,
    `${search}|${status}|${topic}|${sort.key}|${sort.direction}`,
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <SearchInput
          className="w-full sm:w-80"
          placeholder="Пошук: № звернення, № замовлення чи контакт"
          value={search}
          onChange={setSearch}
        />
        <Select items={STATUS_ITEMS} value={status} onValueChange={(value) => setStatus(value ?? ALL)}>
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.icon ? <IconLabel icon={item.icon} label={item.label} /> : item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select items={TOPIC_ITEMS} value={topic} onValueChange={(value) => setTopic(value ?? ALL)}>
          <SelectTrigger className="w-60">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {TOPIC_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                <IconLabel icon={item.icon} label={item.label} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="rounded-xl border">
        <SupportTable
          requests={pageItems}
          sort={sort}
          onSort={(key: SortKey) => setSort((current) => nextSort(current, key))}
          onSelect={(request) => setSelectedId(request.id)}
          emptyText={loading ? 'Завантаження…' : 'Звернень немає'}
        />
      </div>
      <Pagination page={page} pageCount={pageCount} total={requests.length} onChange={setPage} />
      <SupportSheet request={selected} currentEmail={identity?.email ?? null} onClose={() => setSelectedId(null)} onChangeStatus={handleChangeStatus} />
    </div>
  )
}

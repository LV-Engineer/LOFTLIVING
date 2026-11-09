import { BadgeCheck, CircleDashed, LayoutGrid, Wallet } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import { PriceConflictError, StatusConflictError, TakeConflictError, WeightConflictError, changeStatus, setParcelWeight, setPrice, takeOrder } from '@/api/orders'
import { OrderSheet } from '@/components/OrderSheet'
import { OrdersTable } from '@/components/OrdersTable'
import { IconLabel } from '@/components/IconLabel'
import { Pagination } from '@/components/Pagination'
import { SearchInput } from '@/components/SearchInput'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useIdentity } from '@/hooks/useIdentity'
import { useOrders } from '@/hooks/useOrders'
import { usePagination } from '@/hooks/usePagination'
import { PAGE_SIZE } from '@/lib/constants'
import { categoryIcon } from '@/lib/categories'
import { DEFAULT_SORT, nextSort, sortOrders, type Sort, type SortKey } from '@/lib/sorting'
import { STATUSES, STATUS_CODES } from '@/lib/statuses'
import type { Order, OrderStatus } from '@/types/order'

const ALL = 'all'
const PAID = 'paid'
const UNPAID = 'unpaid'

const PAYMENT_ITEMS = [
  { value: ALL, label: 'Уся оплата', icon: Wallet },
  { value: PAID, label: 'Оплачено', icon: BadgeCheck },
  { value: UNPAID, label: 'Не оплачено', icon: CircleDashed },
]

const STATUS_ITEMS = [
  { value: ALL, label: 'Усі статуси', icon: null },
  ...STATUS_CODES.map((code) => ({ value: code, label: STATUSES[code].label, icon: STATUSES[code].icon })),
]

export const OrdersPage = () => {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState<string>(ALL)
  const [payment, setPayment] = useState<string>(ALL)
  const [category, setCategory] = useState<string>(ALL)
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const { orders: allOrders, loading, reload } = useOrders()
  const identity = useIdentity()
  const selected = allOrders.find((order) => order.id === selectedId) ?? null

  const handleChangeStatus = async (order: Order, status: OrderStatus) => {
    try {
      await changeStatus(order.id, status)
      toast.success(`Статус заявки №${order.number} змінено`)
    } catch (error) {
      toast.error(error instanceof StatusConflictError ? 'Статус змінити не вдалося' : 'Помилка зміни статусу')
    } finally {
      reload()
    }
  }

  const handleSetPrice = async (order: Order, price: number) => {
    try {
      await setPrice(order.id, price)
      toast.success(`Ціну замовлення №${order.number} збережено`)
    } catch (error) {
      toast.error(error instanceof PriceConflictError ? 'Ціну змінити не вдалося' : 'Не вдалося зберегти ціну')
    } finally {
      reload()
    }
  }

  const handleSetWeight = async (order: Order, weight: number) => {
    try {
      await setParcelWeight(order.id, weight)
      toast.success(`Вагу замовлення №${order.number} збережено`)
    } catch (error) {
      toast.error(error instanceof WeightConflictError ? 'Вагу змінити не вдалося' : 'Не вдалося зберегти вагу')
    } finally {
      reload()
    }
  }

  const handleTake = async (order: Order) => {
    try {
      await takeOrder(order.id)
      toast.success(`Заявку №${order.number} взято в роботу`)
    } catch (error) {
      toast.error(error instanceof TakeConflictError ? 'Заявку вже взято іншим менеджером' : 'Не вдалося взяти заявку')
    } finally {
      reload()
    }
  }

  const categoryItems = useMemo(
    () => [
      { value: ALL, label: 'Усі категорії', icon: LayoutGrid },
      ...[...new Set(allOrders.map((order) => order.categoryName))]
        .sort()
        .map((name) => ({ value: name, label: name, icon: categoryIcon(name) })),
    ],
    [allOrders],
  )

  const orders = useMemo(() => {
    const query = search.trim().toLowerCase()
    return sortOrders(allOrders, sort).filter((order) => {
      if (status !== ALL && order.status !== status) return false
      if (payment === PAID && !order.paidAt) return false
      if (payment === UNPAID && order.paidAt) return false
      if (category !== ALL && order.categoryName !== category) return false
      if (!query) return true
      return (
        order.number.toLowerCase() === query ||
        order.clientName.toLowerCase().includes(query)
      )
    })
  }, [allOrders, search, status, payment, category, sort])

  const { page, pageCount, pageItems, setPage } = usePagination(
    orders,
    PAGE_SIZE,
    `${search}|${status}|${payment}|${category}|${sort.key}|${sort.direction}`,
  )

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-3">
        <SearchInput className="w-full sm:w-72" placeholder="Пошук: № або ім'я клієнта" value={search} onChange={setSearch} />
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
        <Select items={PAYMENT_ITEMS} value={payment} onValueChange={(value) => setPayment(value ?? ALL)}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PAYMENT_ITEMS.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                <IconLabel icon={item.icon} label={item.label} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select items={categoryItems} value={category} onValueChange={(value) => setCategory(value ?? ALL)}>
          <SelectTrigger className="w-56">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categoryItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                <IconLabel icon={item.icon} label={item.label} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="rounded-xl border">
        <OrdersTable orders={pageItems} sort={sort} onSort={(key: SortKey) => setSort((current) => nextSort(current, key))} onSelect={(order) => setSelectedId(order.id)} emptyText={loading ? 'Завантаження…' : 'Замовлень немає'} />
      </div>
      <Pagination page={page} pageCount={pageCount} total={orders.length} onChange={setPage} />
      <OrderSheet
        order={selected}
        onClose={() => setSelectedId(null)}
        currentEmail={identity?.email ?? null}
        onTake={handleTake}
        onChangeStatus={handleChangeStatus}
        onSetPrice={handleSetPrice}
        onSetWeight={handleSetWeight}
      />
    </div>
  )
}

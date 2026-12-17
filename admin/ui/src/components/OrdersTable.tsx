import { PaidBadge } from '@/components/PaidBadge'
import { SortHead } from '@/components/SortHead'
import { StatusBadge } from '@/components/StatusBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate } from '@/lib/format'
import type { Sort, SortKey } from '@/lib/sorting'
import type { Order } from '@/types/order'

type OrdersTableProps = {
  orders: Order[]
  onSelect: (order: Order) => void
  emptyText: string
  sort: Sort
  onSort: (key: SortKey) => void
}

export const OrdersTable = ({ orders, onSelect, emptyText, sort, onSort }: OrdersTableProps) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className="w-16">№</TableHead>
        <TableHead>Категорія</TableHead>
        <TableHead>Клієнт</TableHead>
        <TableHead>Телефон</TableHead>
        <SortHead label="Статус" sortKey="status" sort={sort} onSort={onSort} />
        <TableHead>Оплата</TableHead>
        <SortHead label="Створено" sortKey="createdAt" sort={sort} onSort={onSort} />
      </TableRow>
    </TableHeader>
    <TableBody>
      {orders.map((order) => (
        <TableRow key={order.id} className="cursor-pointer" onClick={() => onSelect(order)}>
          <TableCell className="text-muted-foreground">{order.number}</TableCell>
          <TableCell>
            {order.categoryName}
            {order.isTurnkey && <span className="ml-2 text-xs text-muted-foreground">під ключ</span>}
          </TableCell>
          <TableCell>
            {order.clientName}
          </TableCell>
          <TableCell>{order.phone ?? '—'}</TableCell>
          <TableCell>
            <StatusBadge status={order.status} />
          </TableCell>
          <TableCell>
            <PaidBadge paid={order.paidAt !== null} />
          </TableCell>
          <TableCell className="text-muted-foreground">{formatDate(order.createdAt)}</TableCell>
        </TableRow>
      ))}
      {orders.length === 0 && (
        <TableRow>
          <TableCell colSpan={7} className="py-10 text-center text-muted-foreground">
            {emptyText}
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  </Table>
)

import { SortHead } from '@/components/SortHead'
import { SupportBadge } from '@/components/SupportBadge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate } from '@/lib/format'
import type { Sort, SortKey } from '@/lib/sorting'
import { IconLabel } from '@/components/IconLabel'
import { SUPPORT_TOPICS } from '@/lib/supportMeta'
import type { SupportRequest } from '@/types/support'

type SupportTableProps = {
  requests: SupportRequest[]
  onSelect: (request: SupportRequest) => void
  emptyText: string
  sort: Sort
  onSort: (key: SortKey) => void
}

export const SupportTable = ({ requests, onSelect, emptyText, sort, onSort }: SupportTableProps) => (
  <Table>
    <TableHeader>
      <TableRow>
        <TableHead className="w-16">№</TableHead>
        <TableHead>Тема</TableHead>
        <TableHead>Замовлення</TableHead>
        <TableHead>Контакт</TableHead>
        <SortHead label="Статус" sortKey="status" sort={sort} onSort={onSort} />
        <SortHead label="Створено" sortKey="createdAt" sort={sort} onSort={onSort} />
      </TableRow>
    </TableHeader>
    <TableBody>
      {requests.map((request) => (
        <TableRow key={request.id} className="cursor-pointer" onClick={() => onSelect(request)}>
          <TableCell className="text-muted-foreground">{request.id.slice(0, 8)}</TableCell>
          <TableCell>
            <IconLabel icon={SUPPORT_TOPICS[request.topic].icon} label={SUPPORT_TOPICS[request.topic].label} />
          </TableCell>
          <TableCell>{request.orderNumber ? `№${request.orderNumber}` : '—'}</TableCell>
          <TableCell>{request.contact}</TableCell>
          <TableCell>
            <SupportBadge status={request.status} />
          </TableCell>
          <TableCell className="text-muted-foreground">{formatDate(request.createdAt)}</TableCell>
        </TableRow>
      ))}
      {requests.length === 0 && (
        <TableRow>
          <TableCell colSpan={6} className="py-10 text-center text-muted-foreground">
            {emptyText}
          </TableCell>
        </TableRow>
      )}
    </TableBody>
  </Table>
)

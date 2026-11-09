import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'

import { TableHead } from '@/components/ui/table'
import type { Sort, SortKey } from '@/lib/sorting'

type SortHeadProps = {
  label: string
  sortKey: SortKey
  sort: Sort
  onSort: (key: SortKey) => void
}

export const SortHead = ({ label, sortKey, sort, onSort }: SortHeadProps) => {
  const Icon = sort.key !== sortKey ? ArrowUpDown : sort.direction === 'asc' ? ArrowUp : ArrowDown
  return (
    <TableHead>
      <button type="button" className="inline-flex items-center gap-1 hover:text-foreground" onClick={() => onSort(sortKey)}>
        {label}
        <Icon className="size-3.5" />
      </button>
    </TableHead>
  )
}

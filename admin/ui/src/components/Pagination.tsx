import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Button } from '@/components/ui/button'

type PaginationProps = {
  page: number
  pageCount: number
  total: number
  onChange: (page: number) => void
}

const SIBLINGS = 1

const visiblePages = (page: number, pageCount: number): (number | null)[] => {
  const wanted = new Set([1, pageCount])
  for (let value = page - SIBLINGS; value <= page + SIBLINGS; value++) {
    if (value >= 1 && value <= pageCount) wanted.add(value)
  }
  const sorted = [...wanted].sort((a, b) => a - b)
  return sorted.flatMap((value, index) => (index > 0 && value - sorted[index - 1] > 1 ? [null, value] : [value]))
}

export const Pagination = ({ page, pageCount, total, onChange }: PaginationProps) => {
  if (pageCount <= 1) return null
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-muted-foreground">
      <span>Усього: {total}</span>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Попередня сторінка">
          <ChevronLeft />
        </Button>
        {visiblePages(page, pageCount).map((value, index) =>
          value === null ? (
            <span key={`gap-${index}`} className="w-6 text-center">
              …
            </span>
          ) : (
            <Button
              key={value}
              variant={value === page ? 'default' : 'outline'}
              size="icon"
              aria-current={value === page ? 'page' : undefined}
              onClick={() => onChange(value)}
            >
              {value}
            </Button>
          ),
        )}
        <Button variant="outline" size="icon" disabled={page >= pageCount} onClick={() => onChange(page + 1)} aria-label="Наступна сторінка">
          <ChevronRight />
        </Button>
      </div>
    </div>
  )
}

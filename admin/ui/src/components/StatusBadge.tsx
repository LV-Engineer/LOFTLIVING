import { IconLabel } from '@/components/IconLabel'
import { Badge } from '@/components/ui/badge'
import { STATUSES } from '@/lib/statuses'
import type { OrderStatus } from '@/types/order'

type StatusBadgeProps = {
  status: OrderStatus
}

export const StatusBadge = ({ status }: StatusBadgeProps) => (
  <Badge variant="outline" className={`border-transparent ${STATUSES[status].className}`}>
    <IconLabel icon={STATUSES[status].icon} label={STATUSES[status].label} />
  </Badge>
)

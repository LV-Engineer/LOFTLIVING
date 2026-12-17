import { IconLabel } from '@/components/IconLabel'
import { Badge } from '@/components/ui/badge'
import { SUPPORT_STATUSES } from '@/lib/supportMeta'
import type { SupportStatus } from '@/types/support'

type SupportBadgeProps = {
  status: SupportStatus
}

export const SupportBadge = ({ status }: SupportBadgeProps) => (
  <Badge variant="outline" className={`border-transparent ${SUPPORT_STATUSES[status].className}`}>
    <IconLabel icon={SUPPORT_STATUSES[status].icon} label={SUPPORT_STATUSES[status].label} />
  </Badge>
)

import { IconLabel } from '@/components/IconLabel'
import { Badge } from '@/components/ui/badge'
import { SOCIAL_STATUSES } from '@/lib/socialMeta'
import type { SocialStatus } from '@/types/social'

type SocialBadgeProps = {
  status: SocialStatus
}

export const SocialBadge = ({ status }: SocialBadgeProps) => (
  <Badge variant="outline" className={`border-transparent ${SOCIAL_STATUSES[status].className}`}>
    <IconLabel icon={SOCIAL_STATUSES[status].icon} label={SOCIAL_STATUSES[status].label} />
  </Badge>
)

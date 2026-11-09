import { BadgeCheck, CircleDashed } from 'lucide-react'

import { IconLabel } from '@/components/IconLabel'
import { Badge } from '@/components/ui/badge'

type PaidBadgeProps = {
  paid: boolean
}

export const PaidBadge = ({ paid }: PaidBadgeProps) =>
  paid ? (
    <Badge variant="outline" className="border-transparent bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
      <IconLabel icon={BadgeCheck} label="Оплачено" />
    </Badge>
  ) : (
    <Badge variant="outline" className="border-transparent bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
      <IconLabel icon={CircleDashed} label="Не оплачено" />
    </Badge>
  )

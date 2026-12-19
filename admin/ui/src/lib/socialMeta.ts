import { CalendarClock, CircleCheck, Hourglass, Sparkles, TriangleAlert } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import type { SocialStatus } from '@/types/social'

type SocialStatusView = {
  label: string
  icon: LucideIcon
  className: string
}

export const SOCIAL_STATUSES: Record<SocialStatus, SocialStatusView> = {
  new: { label: 'Генерується', icon: Sparkles, className: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200' },
  pending_approval: { label: 'Чекає схвалення', icon: Hourglass, className: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200' },
  approved: { label: 'Заплановано', icon: CalendarClock, className: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200' },
  published: { label: 'Опубліковано', icon: CircleCheck, className: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' },
  failed: { label: 'Помилка', icon: TriangleAlert, className: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200' },
}

export const SOCIAL_STATUS_CODES = Object.keys(SOCIAL_STATUSES) as SocialStatus[]

export const EDITABLE_STATUSES: SocialStatus[] = ['pending_approval', 'failed']

export const DELETABLE_STATUSES: SocialStatus[] = ['new', 'pending_approval', 'approved', 'failed']

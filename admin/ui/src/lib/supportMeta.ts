import { CircleCheck, CircleDot, MessageCircle, Package, Pencil, Wrench, XCircle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import type { SupportStatus, SupportTopic } from '@/types/support'

type TopicView = {
  label: string
  icon: LucideIcon
}

type StatusView = TopicView & {
  className: string
}

export const SUPPORT_TOPICS: Record<SupportTopic, TopicView> = {
  change: { label: 'Зміна замовлення', icon: Pencil },
  cancel: { label: 'Скасування замовлення', icon: XCircle },
  damaged: { label: 'Проблема з товаром', icon: Package },
  other: { label: 'Інше', icon: MessageCircle },
}

export const SUPPORT_STATUSES: Record<SupportStatus, StatusView> = {
  new: { label: 'Нове', icon: CircleDot, className: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200' },
  in_progress: { label: 'В роботі', icon: Wrench, className: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200' },
  resolved: { label: 'Вирішено', icon: CircleCheck, className: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' },
}

export const SUPPORT_TRANSITIONS: Record<SupportStatus, SupportStatus[]> = {
  new: ['in_progress'],
  in_progress: ['resolved'],
  resolved: [],
}

export const SUPPORT_STATUS_CODES = Object.keys(SUPPORT_STATUSES) as SupportStatus[]
export const SUPPORT_TOPIC_CODES = Object.keys(SUPPORT_TOPICS) as SupportTopic[]

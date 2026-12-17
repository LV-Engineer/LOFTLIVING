import { Ban, CircleCheck, CircleX, CreditCard, Factory, MapPin, MessageCircle, Phone, Sparkles, Truck, Wrench } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import type { OrderStatus } from '@/types/order'

type StatusView = {
  label: string
  icon: LucideIcon
  className: string
}

export const STATUSES: Record<OrderStatus, StatusView> = {
  new: { label: 'Нова', icon: Sparkles, className: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-200' },
  awaiting_consultation: { label: 'Чекає консультації', icon: Phone, className: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200' },
  in_progress: { label: 'В роботі', icon: Wrench, className: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200' },
  clarifying: { label: 'Уточнення', icon: MessageCircle, className: 'bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200' },
  awaiting_payment: { label: 'Чекає оплати', icon: CreditCard, className: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-200' },
  production: { label: 'Виробництво', icon: Factory, className: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-950 dark:text-cyan-200' },
  awaiting_delivery: { label: 'Очікує доставки', icon: MapPin, className: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200' },
  delivery: { label: 'Доставка', icon: Truck, className: 'bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-200' },
  done: { label: 'Виконано', icon: CircleCheck, className: 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-200' },
  rejected: { label: 'Відхилено', icon: CircleX, className: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200' },
  cancelled: { label: 'Скасовано', icon: Ban, className: 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-200' },
}

export const TAKEABLE_STATUSES: OrderStatus[] = ['new', 'awaiting_consultation']

export const MANAGER_STATUSES: OrderStatus[] = [
  'in_progress',
  'clarifying',
  'awaiting_payment',
  'production',
  'awaiting_delivery',
  'delivery',
  'done',
  'cancelled',
  'rejected',
]

export const STATUS_CODES = Object.keys(STATUSES) as OrderStatus[]

export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  new: ['in_progress', 'cancelled'],
  awaiting_consultation: ['in_progress', 'cancelled'],
  in_progress: ['clarifying', 'awaiting_payment', 'cancelled'],
  clarifying: ['in_progress', 'cancelled'],
  awaiting_payment: ['production', 'cancelled'],
  production: ['awaiting_delivery'],
  awaiting_delivery: ['delivery'],
  delivery: ['done', 'rejected'],
  done: [],
  cancelled: [],
  rejected: [],
}

export const WEIGHT_EDITABLE: OrderStatus[] = ['production']

export const PRICE_EDITABLE: OrderStatus[] = ['in_progress', 'clarifying']

export const MAIN_FLOW: OrderStatus[] = ['in_progress', 'awaiting_payment', 'production', 'awaiting_delivery', 'delivery', 'done']

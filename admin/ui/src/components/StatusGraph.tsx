import { ArrowDown, ArrowRight, ArrowUpDown, Ban } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { IconLabel } from '@/components/IconLabel'
import { Button } from '@/components/ui/button'
import { MAIN_FLOW, STATUSES, TRANSITIONS } from '@/lib/statuses'
import type { Order, OrderStatus } from '@/types/order'
import { cn } from '@/lib/utils'

type StatusGraphProps = {
  order: Order
  canTake: boolean
  isOwner: boolean
  hasPrice: boolean
  hasWeight: boolean
  hasAddress: boolean
  isPaid: boolean
  onSelect: (status: OrderStatus) => void
}

type NodeProps = {
  code: OrderStatus
  current: boolean
  enabled: boolean
  onSelect: (status: OrderStatus) => void
}

const START_STATUSES: OrderStatus[] = ['new', 'awaiting_consultation']

const StatusNode = ({ code, current, enabled, onSelect }: NodeProps) => (
  <button
    type="button"
    disabled={!enabled}
    onClick={() => onSelect(code)}
    className={cn(
      'flex w-36 shrink-0 items-center justify-center rounded-lg border px-2 py-2 text-center text-sm whitespace-nowrap transition',
      current && `${STATUSES[code].className} border-transparent ring-2 ring-foreground/40`,
      !current && enabled && 'cursor-pointer border-foreground/40 bg-background hover:bg-muted',
      !current && !enabled && 'border-dashed opacity-40',
    )}
  >
    <IconLabel icon={STATUSES[code].icon} label={STATUSES[code].label} />
  </button>
)

const Arrow = ({ icon: Icon }: { icon: LucideIcon }) => (
  <span className="flex w-8 shrink-0 justify-center text-muted-foreground">
    <Icon className="size-4" />
  </span>
)

export const StatusGraph = ({ order, canTake, isOwner, hasPrice, hasWeight, hasAddress, isPaid, onSelect }: StatusGraphProps) => {
  const isStart = START_STATUSES.includes(order.status)
  const startCode: OrderStatus = isStart ? order.status : order.isTurnkey ? 'awaiting_consultation' : 'new'
  const reachable = TRANSITIONS[order.status]
  const isEnabled = (code: OrderStatus): boolean =>
    reachable.includes(code) &&
    (isStart ? canTake && code === 'in_progress' : isOwner) &&
    (code !== 'awaiting_payment' || hasPrice) &&
    (code !== 'production' || isPaid) &&
    (code !== 'awaiting_delivery' || hasWeight) &&
    (code !== 'delivery' || hasAddress)
  const canCancel = (isStart ? canTake : isOwner) && reachable.includes('cancelled') && !isPaid

  return (
    <div className="flex flex-col gap-2 overflow-x-auto p-1.5">
      <div className="flex min-w-max items-center">
        <StatusNode code={startCode} current={isStart} enabled={false} onSelect={onSelect} />
        <Arrow icon={ArrowRight} />
        {MAIN_FLOW.map((code, index) => (
          <div key={code} className="flex items-center">
            {index > 0 && <Arrow icon={ArrowRight} />}
            <StatusNode code={code} current={order.status === code} enabled={isEnabled(code)} onSelect={onSelect} />
          </div>
        ))}
      </div>
      <div className="ml-[11rem] flex w-36 justify-center text-muted-foreground">
        <ArrowUpDown className="size-4" />
      </div>
      <div className="ml-[11rem]">
        <StatusNode
          code="clarifying"
          current={order.status === 'clarifying'}
          enabled={isEnabled('clarifying')}
          onSelect={onSelect}
        />
      </div>
      <div className="ml-[55rem] flex w-36 justify-center text-muted-foreground">
        <ArrowDown className="size-4" />
      </div>
      <div className="ml-[55rem]">
        <StatusNode code="rejected" current={order.status === 'rejected'} enabled={isEnabled('rejected')} onSelect={onSelect} />
      </div>
      {isOwner && !hasPrice && reachable.includes('awaiting_payment') && (
        <span className="text-sm text-muted-foreground">Щоб перейти до «Чекає оплати», вкажіть ціну замовлення</span>
      )}
      {isOwner && !hasWeight && reachable.includes('awaiting_delivery') && (
        <span className="text-sm text-muted-foreground">Щоб перейти до «Очікує доставки», вкажіть вагу посилки</span>
      )}
      {isOwner && !hasAddress && order.status === 'awaiting_delivery' && (
        <span className="text-sm text-muted-foreground">Перехід до «Доставка» стане доступним після вибору відділення клієнтом</span>
      )}
      {isOwner && !isPaid && order.status === 'awaiting_payment' && (
        <span className="text-sm text-muted-foreground">Перехід до «Виробництво» стане доступним після оплати</span>
      )}
      {isOwner && isPaid && reachable.includes('cancelled') && (
        <span className="text-sm text-muted-foreground">Після оплати замовлення скасувати неможливо</span>
      )}
      {canCancel && (
        <div className="pt-2">
          <Button variant="outline" className="text-destructive" onClick={() => onSelect('cancelled')}>
            <Ban />
            Скасувати замовлення
          </Button>
        </div>
      )}
      {order.status === 'rejected' && <span className="text-sm text-muted-foreground">Клієнт відмовився від посилки</span>}
      {order.status === 'cancelled' && <span className="text-sm text-muted-foreground">Замовлення скасовано</span>}
    </div>
  )
}

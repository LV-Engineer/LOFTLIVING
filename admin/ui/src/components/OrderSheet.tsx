import { Send } from 'lucide-react'
import { useState } from 'react'

import { ConfirmDialog } from '@/components/ConfirmDialog'
import { Field } from '@/components/Field'
import { PhotoLinks } from '@/components/PhotoLinks'
import { PriceField } from '@/components/PriceField'
import { WeightField } from '@/components/WeightField'
import { ResizableBottomSheetContent } from '@/components/ResizableBottomSheetContent'
import { StatusBadge } from '@/components/StatusBadge'
import { StatusGraph } from '@/components/StatusGraph'
import { buttonVariants } from '@/components/ui/button'
import { Sheet, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { formatDate } from '@/lib/format'
import { telegramLink } from '@/lib/telegram'
import { PRICE_EDITABLE, STATUSES, TAKEABLE_STATUSES, WEIGHT_EDITABLE } from '@/lib/statuses'
import type { Order, OrderStatus } from '@/types/order'

type OrderSheetProps = {
  order: Order | null
  onClose: () => void
  currentEmail: string | null
  onTake: (order: Order) => void
  onChangeStatus: (order: Order, status: OrderStatus) => void
  onSetPrice: (order: Order, price: number) => void
  onSetWeight: (order: Order, weight: number) => void
}

export const OrderSheet = ({ order, onClose, currentEmail, onTake, onChangeStatus, onSetPrice, onSetWeight }: OrderSheetProps) => {
  const isOwner = order !== null && order.managerEmail !== null && order.managerEmail === currentEmail
  const canTake = order !== null && TAKEABLE_STATUSES.includes(order.status) && (order.managerEmail === null || isOwner)
  const [confirmTake, setConfirmTake] = useState(false)
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null)

  const handleSelect = (status: OrderStatus) => {
    if (canTake && status === 'in_progress') {
      setConfirmTake(true)
      return
    }
    setPendingStatus(status)
  }

  const handleConfirmTake = () => {
    if (order) onTake(order)
    setConfirmTake(false)
  }

  const handleConfirmStatus = () => {
    if (order && pendingStatus) onChangeStatus(order, pendingStatus)
    setPendingStatus(null)
  }

  return (
    <>
      <Sheet open={order !== null} onOpenChange={(open) => !open && onClose()}>
        <ResizableBottomSheetContent>
          {order && (
            <>
              <SheetHeader className="pt-6">
                <SheetTitle>Замовлення №{order.number}</SheetTitle>
                <div>
                  <StatusBadge status={order.status} />
                </div>
              </SheetHeader>
              <dl className="grid gap-x-8 gap-y-4 px-4 md:grid-cols-2 xl:grid-cols-3">
                <Field label="Категорія" value={order.categoryName + (order.isTurnkey ? ' · під ключ' : '')} />
                <Field
                  label="Клієнт"
                  value={
                    <span className="flex flex-wrap items-center gap-3">
                      {order.clientName}
                      {telegramLink(order.username, order.phone) && (
                        <a
                          href={telegramLink(order.username, order.phone) ?? undefined}
                          target="_blank"
                          rel="noreferrer"
                          className={buttonVariants({ variant: 'outline', size: 'sm' })}
                        >
                          <Send />
                          Написати в Telegram
                        </a>
                      )}
                    </span>
                  }
                />
                <Field label="Телефон" value={order.phone} />
                <Field label="Менеджер" value={order.managerEmail} />
                <Field label="Створено" value={formatDate(order.createdAt)} />
                <Field
                  label="Ціна"
                  value={
                    <PriceField
                      key={`${order.id}-${order.price}`}
                      price={order.price}
                      suggested={order.suggestedPrice}
                      editable={isOwner && PRICE_EDITABLE.includes(order.status)}
                      onSave={(price) => onSetPrice(order, price)}
                    />
                  }
                />
                <Field label="Оплачено" value={order.paidAt && formatDate(order.paidAt)} />
                <Field
                  label="Вага посилки"
                  value={
                    <WeightField
                      key={`${order.id}-${order.parcelWeight}`}
                      weight={order.parcelWeight}
                      editable={isOwner && WEIGHT_EDITABLE.includes(order.status)}
                      onSave={(weight) => onSetWeight(order, weight)}
                    />
                  }
                />
                <Field label="Відділення" value={order.deliveryAddress} />
                <Field label="ТТН" value={order.trackingNumber} />
                <Field label="Фото" value={order.photoUrls.length > 0 && <PhotoLinks urls={order.photoUrls} />} />
                <div className="md:col-span-2 xl:col-span-3">
                  <Field label="Параметри" value={order.parameters} />
                </div>
              </dl>
              <div className="flex flex-col gap-3 px-4 pb-6">
                <span className="text-sm text-muted-foreground">
                  {canTake
                    ? 'Щоб взяти замовлення в роботу, натисніть «В роботі»'
                    : 'Статус'}
                </span>
                <StatusGraph
                  order={order}
                  canTake={canTake}
                  isOwner={isOwner}
                  hasPrice={order.price !== null}
                  hasWeight={order.parcelWeight !== null}
                  hasAddress={order.deliveryAddress !== null}
                  isPaid={order.paidAt !== null}
                  onSelect={handleSelect}
                />
              </div>
            </>
          )}
        </ResizableBottomSheetContent>
      </Sheet>
      <ConfirmDialog
        open={order !== null && confirmTake}
        title={`Взяти замовлення №${order?.number ?? ''} в роботу?`}
        description="Замовлення закріпиться за вами, а клієнт отримає сповіщення про зміну статусу."
        confirmLabel="Взяти в роботу"
        onConfirm={handleConfirmTake}
        onCancel={() => setConfirmTake(false)}
      />
      <ConfirmDialog
        open={order !== null && pendingStatus !== null}
        title={`Змінити статус замовлення №${order?.number ?? ''}?`}
        description={
          pendingStatus === 'cancelled'
            ? 'Замовлення буде скасовано без можливості повернення, клієнт отримає сповіщення в Telegram.'
            : `Статус зміниться на «${pendingStatus ? STATUSES[pendingStatus].label : ''}», клієнт отримає сповіщення в Telegram.`
        }
        confirmLabel={pendingStatus === 'cancelled' ? 'Скасувати замовлення' : 'Змінити статус'}
        onConfirm={handleConfirmStatus}
        onCancel={() => setPendingStatus(null)}
      />
    </>
  )
}

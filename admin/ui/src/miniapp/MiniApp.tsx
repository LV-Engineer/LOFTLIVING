import { CircleCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { ApiError, chooseDelivery, fetchOrder, fetchWarehouses } from '@/miniapp/api'
import type { MapView, MiniOrder, Warehouse } from '@/miniapp/types'
import { WarehouseMap } from '@/miniapp/WarehouseMap'

const MIN_ZOOM = 11
const LOAD_DELAY_MS = 350
const CLOSE_DELAY_MS = 1800

const errorText = (error: unknown): string => {
  if (error instanceof ApiError && error.status === 409) return 'Вибір відділення для цього замовлення вже недоступний'
  if (error instanceof ApiError && (error.status === 401 || error.status === 400)) {
    return 'Відкрийте цю сторінку кнопкою з повідомлення бота'
  }
  if (error instanceof ApiError && error.status === 502) return 'Нова Пошта тимчасово недоступна, спробуйте за хвилину'
  return 'Сталася помилка, спробуйте ще раз'
}

export const MiniApp = () => {
  const [order, setOrder] = useState<MiniOrder | null>(null)
  const [fatal, setFatal] = useState<string | null>(null)
  const [warehouses, setWarehouses] = useState<Warehouse[]>([])
  const [selected, setSelected] = useState<Warehouse | null>(null)
  const [zoomedIn, setZoomedIn] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const requestId = useRef(0)

  useEffect(() => {
    const app = window.Telegram?.WebApp
    app?.ready()
    app?.expand()
    if (app?.colorScheme === 'dark') document.documentElement.classList.add('dark')
    fetchOrder()
      .then((value) => {
        if (value.status === 'awaiting_delivery') setOrder(value)
        else setFatal(value.deliveryAddress ? `Відділення вже обрано: ${value.deliveryAddress}` : 'Вибір відділення недоступний')
      })
      .catch((error: unknown) => setFatal(errorText(error)))
  }, [])

  const handleViewChange = (view: MapView) => {
    if (timer.current) clearTimeout(timer.current)
    const close = view.zoom >= MIN_ZOOM
    setZoomedIn(close)
    if (!close) {
      setWarehouses([])
      return
    }
    timer.current = setTimeout(() => {
      const id = ++requestId.current
      setLoading(true)
      fetchWarehouses(view)
        .then((items) => {
          if (id !== requestId.current) return
          setWarehouses(items)
          setMessage(null)
        })
        .catch((error: unknown) => {
          if (id === requestId.current) setMessage(errorText(error))
        })
        .finally(() => {
          if (id === requestId.current) setLoading(false)
        })
    }, LOAD_DELAY_MS)
  }

  const handleConfirm = () => {
    if (!selected) return
    setSubmitting(true)
    chooseDelivery(selected.ref)
      .then(() => {
        setDone(true)
        setTimeout(() => window.Telegram?.WebApp.close(), CLOSE_DELAY_MS)
      })
      .catch((error: unknown) => setMessage(errorText(error)))
      .finally(() => setSubmitting(false))
  }

  if (fatal) return <p className="p-6 text-center text-muted-foreground">{fatal}</p>
  if (!order) return <p className="p-6 text-center text-muted-foreground">Завантаження…</p>
  if (done) {
    return (
      <div className="flex flex-col items-center gap-3 p-8 text-center">
        <CircleCheck className="size-12 text-green-600" />
        <p className="text-lg font-medium">Дякуємо! Відділення обрано</p>
        <p className="text-sm text-muted-foreground">Ми підготуємо відправлення та повідомимо вас у чаті.</p>
      </div>
    )
  }

  const hint = message ?? (loading ? 'Завантаження відділень…' : !zoomedIn ? 'Наблизьте карту до свого міста' : null)

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-background text-foreground">
      <WarehouseMap
        className="absolute inset-0"
        warehouses={warehouses}
        selected={selected}
        onSelect={setSelected}
        onViewChange={handleViewChange}
      />
      {hint && (
        <p
          className={`absolute top-3 left-3 z-[1100] max-w-[70%] rounded-md bg-background px-3 py-1.5 text-xs shadow-md ${message ? 'text-destructive' : ''}`}
        >
          {hint}
        </p>
      )}
      {selected && (
        <div className="absolute inset-x-0 bottom-0 z-[1100] flex flex-col gap-2 rounded-t-2xl border-t bg-background p-4 shadow-2xl">
          <p className="line-clamp-2 text-sm font-medium">
            {selected.cityName ? `${selected.cityName}, ` : ''}
            {selected.name}
          </p>
          <Button size="lg" className="h-11" disabled={submitting} onClick={handleConfirm}>
            Підтвердити відділення
          </Button>
        </div>
      )}
    </div>
  )
}

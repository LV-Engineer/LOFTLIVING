import { CalendarIcon } from 'lucide-react'
import { useState } from 'react'
import { uk } from 'react-day-picker/locale'

import { Calendar } from '@/components/ui/calendar'
import { buttonVariants } from '@/components/ui/button'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toDateTimeLocal } from '@/lib/format'
import { cn } from '@/lib/utils'

const DEFAULT_TIME = '12:00'

const toItems = (count: number) =>
  Array.from({ length: count }, (_, index) => {
    const label = String(index).padStart(2, '0')
    return { value: label, label }
  })

const HOURS = toItems(24)
const MINUTES = toItems(60)

type DateTimePickerProps = {
  value: string
  onChange: (value: string) => void
  className?: string
}

type TimeSelectProps = {
  items: { value: string; label: string }[]
  value: string
  onChange: (value: string) => void
}

const TimeSelect = ({ items, value, onChange }: TimeSelectProps) => (
  <Select items={items} value={value} onValueChange={(next) => next && onChange(next)}>
    <SelectTrigger className="w-16">
      <SelectValue />
    </SelectTrigger>
    <SelectContent>
      {items.map((item) => (
        <SelectItem key={item.value} value={item.value}>
          {item.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
)

export const DateTimePicker = ({ value, onChange, className }: DateTimePickerProps) => {
  const [open, setOpen] = useState(false)
  const [datePart = '', timePart = DEFAULT_TIME] = value.split('T')
  const date = datePart ? new Date(`${datePart}T00:00`) : undefined
  const hasDate = date !== undefined && !Number.isNaN(date.getTime())

  const handleSelect = (day: Date | undefined) => {
    if (!day) return
    onChange(`${toDateTimeLocal(day).slice(0, 10)}T${timePart || DEFAULT_TIME}`)
    setOpen(false)
  }

  const [hours = '12', minutes = '00'] = timePart.split(':')

  const handleTime = (nextHours: string, nextMinutes: string) => onChange(`${datePart}T${nextHours}:${nextMinutes}`)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger className={cn(buttonVariants({ variant: 'outline' }), 'w-60 justify-start font-normal', className)}>
        <CalendarIcon />
        {hasDate ? `${date.toLocaleDateString('uk-UA', { day: '2-digit', month: 'long', year: 'numeric' })}, ${timePart}` : 'Оберіть дату й час'}
      </PopoverTrigger>
      <PopoverContent>
        <Calendar mode="single" locale={uk} selected={hasDate ? date : undefined} defaultMonth={hasDate ? date : undefined} onSelect={handleSelect} />
        <div className="flex items-center gap-2 border-t px-2 pt-2">
          <span className="text-sm text-muted-foreground">Час</span>
          <TimeSelect items={HOURS} value={hours} onChange={(value) => handleTime(value, minutes)} />
          <span className="text-sm text-muted-foreground">:</span>
          <TimeSelect items={MINUTES} value={minutes} onChange={(value) => handleTime(hours, value)} />
        </div>
      </PopoverContent>
    </Popover>
  )
}

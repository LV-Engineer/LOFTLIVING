import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatPrice } from '@/lib/format'

type PriceFieldProps = {
  price: number | null
  suggested: number | null
  editable: boolean
  onSave: (price: number) => void
}

const digitsOnly = (text: string): string => text.replace(/\D/g, '')

export const PriceField = ({ price, suggested, editable, onSave }: PriceFieldProps) => {
  const initialCents = price === null ? null : Math.round(price * 100)
  const [hryvnias, setHryvnias] = useState(initialCents === null ? '' : String(Math.floor(initialCents / 100)))
  const [kopecks, setKopecks] = useState(initialCents === null ? '' : String(initialCents % 100).padStart(2, '0'))
  const cents = Number(hryvnias || '0') * 100 + Number(kopecks.padStart(2, '0'))
  const changed = cents > 0 && cents !== initialCents

  const suggestedCents = suggested === null ? null : Math.round(suggested * 100)

  const applySuggested = () => {
    if (suggestedCents === null) return
    setHryvnias(String(Math.floor(suggestedCents / 100)))
    setKopecks(String(suggestedCents % 100).padStart(2, '0'))
  }

  if (!editable) return <span>{price === null ? '—' : formatPrice(price)}</span>

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Input
          type="text"
          inputMode="numeric"
          placeholder="0"
          value={hryvnias}
          onChange={(event) => setHryvnias(digitsOnly(event.target.value).slice(0, 7))}
          className="w-28 text-right"
          aria-label="Гривні"
        />
        <span className="text-sm text-muted-foreground">грн</span>
        <Input
          type="text"
          inputMode="numeric"
          placeholder="00"
          value={kopecks}
          onChange={(event) => setKopecks(digitsOnly(event.target.value).slice(0, 2))}
          onBlur={() => kopecks !== '' && setKopecks(kopecks.padStart(2, '0'))}
          className="w-16 text-right"
          aria-label="Копійки"
        />
        <span className="text-sm text-muted-foreground">коп</span>
        <Button size="sm" disabled={!changed} onClick={() => onSave(cents / 100)}>
          Зберегти
        </Button>
      </div>
      {suggested !== null && (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          Рекомендована ціна: {formatPrice(suggested)}
          {suggestedCents !== cents && (
            <Button variant="outline" size="sm" onClick={applySuggested}>
              Підставити
            </Button>
          )}
        </div>
      )}
    </div>
  )
}

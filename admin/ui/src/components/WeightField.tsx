import { useState } from 'react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

type WeightFieldProps = {
  weight: number | null
  editable: boolean
  onSave: (weight: number) => void
}

const WEIGHT_PATTERN = /^\d{1,4}([.,]\d{0,2})?$/

export const WeightField = ({ weight, editable, onSave }: WeightFieldProps) => {
  const [draft, setDraft] = useState(weight === null ? '' : String(weight))
  const value = Number(draft.replace(',', '.'))
  const changed = draft !== '' && value > 0 && value !== weight

  if (!editable) return <span>{weight === null ? '—' : `${weight} кг`}</span>

  return (
    <div className="flex items-center gap-2">
      <Input
        type="text"
        inputMode="decimal"
        placeholder="0"
        value={draft}
        onChange={(event) => {
          const next = event.target.value
          if (next === '' || WEIGHT_PATTERN.test(next)) setDraft(next)
        }}
        className="w-24 text-right"
        aria-label="Вага, кг"
      />
      <span className="text-sm text-muted-foreground">кг</span>
      <Button size="sm" disabled={!changed} onClick={() => onSave(value)}>
        Зберегти
      </Button>
    </div>
  )
}

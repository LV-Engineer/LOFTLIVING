import type { ReactNode } from 'react'

type FieldProps = {
  label: string
  value: ReactNode
}

export const Field = ({ label, value }: FieldProps) => (
  <div className="grid grid-cols-[110px_1fr] gap-3 text-sm">
    <dt className="text-muted-foreground">{label}</dt>
    <dd className="break-words whitespace-pre-wrap">{value || '—'}</dd>
  </div>
)

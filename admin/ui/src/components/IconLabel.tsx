import type { LucideIcon } from 'lucide-react'

type IconLabelProps = {
  icon: LucideIcon
  label: string
}

export const IconLabel = ({ icon: Icon, label }: IconLabelProps) => (
  <span className="inline-flex items-center gap-1.5">
    <Icon className="size-4 shrink-0" />
    {label}
  </span>
)

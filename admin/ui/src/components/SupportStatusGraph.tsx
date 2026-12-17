import { ArrowRight } from 'lucide-react'

import { IconLabel } from '@/components/IconLabel'
import { SUPPORT_STATUSES, SUPPORT_STATUS_CODES, SUPPORT_TRANSITIONS } from '@/lib/supportMeta'
import { cn } from '@/lib/utils'
import type { SupportStatus } from '@/types/support'

type SupportStatusGraphProps = {
  status: SupportStatus
  canChange: boolean
  onSelect: (status: SupportStatus) => void
}

export const SupportStatusGraph = ({ status, canChange, onSelect }: SupportStatusGraphProps) => (
  <div className="flex flex-wrap items-center gap-2">
    {SUPPORT_STATUS_CODES.map((code, index) => {
      const current = code === status
      const enabled = canChange && SUPPORT_TRANSITIONS[status].includes(code)
      return (
        <div key={code} className="flex items-center gap-2">
          {index > 0 && <ArrowRight className="size-4 text-muted-foreground" />}
          <button
            type="button"
            disabled={!enabled}
            onClick={() => onSelect(code)}
            className={cn(
              'flex w-36 items-center justify-center rounded-lg border px-2 py-2 text-sm whitespace-nowrap transition',
              current && `${SUPPORT_STATUSES[code].className} border-transparent ring-2 ring-foreground/40`,
              !current && enabled && 'cursor-pointer border-foreground/40 bg-background hover:bg-muted',
              !current && !enabled && 'border-dashed opacity-40',
            )}
          >
            <IconLabel icon={SUPPORT_STATUSES[code].icon} label={SUPPORT_STATUSES[code].label} />
          </button>
        </div>
      )
    })}
  </div>
)

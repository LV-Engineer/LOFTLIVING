import type { ReactNode } from 'react'

import { SheetContent } from '@/components/ui/sheet'
import { useResizableHeight } from '@/hooks/useResizableHeight'

type ResizableBottomSheetContentProps = {
  children: ReactNode
}

export const ResizableBottomSheetContent = ({ children }: ResizableBottomSheetContentProps) => {
  const { height, startResize } = useResizableHeight()

  return (
    <SheetContent side="bottom" className="overflow-y-auto" style={{ height: `min(${height}px, 92vh)` }}>
      <div
        onPointerDown={startResize}
        title="Потягніть угору або вниз, щоб змінити висоту"
        className="absolute inset-x-0 top-0 z-10 flex h-5 cursor-row-resize touch-none justify-center"
      >
        <div className="mt-1.5 h-1 w-12 rounded-full bg-muted-foreground/40" />
      </div>
      {children}
    </SheetContent>
  )
}

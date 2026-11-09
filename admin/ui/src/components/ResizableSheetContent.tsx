import type { ReactNode } from 'react'

import { SheetContent } from '@/components/ui/sheet'
import { useResizableWidth } from '@/hooks/useResizableWidth'

type ResizableSheetContentProps = {
  children: ReactNode
}

export const ResizableSheetContent = ({ children }: ResizableSheetContentProps) => {
  const { width, startResize } = useResizableWidth()

  return (
    <SheetContent
      side="right"
      className="overflow-y-auto"
      style={{ width: `min(${width}px, 100vw)`, maxWidth: 'none' }}
    >
      <div
        onPointerDown={startResize}
        title="Потягніть, щоб змінити ширину"
        className="absolute inset-y-0 left-0 z-10 hidden w-1.5 cursor-col-resize touch-none hover:bg-border sm:block"
      />
      {children}
    </SheetContent>
  )
}

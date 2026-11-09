import { useState } from 'react'
import type { PointerEvent } from 'react'

const STORAGE_KEY = 'sheet-width'
const MIN_WIDTH = 360
const DEFAULT_WIDTH = 480
const MAX_VIEWPORT_RATIO = 0.9

const clampWidth = (value: number): number =>
  Math.min(Math.max(value, MIN_WIDTH), window.innerWidth * MAX_VIEWPORT_RATIO)

const readStoredWidth = (): number => {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY))
    return stored >= MIN_WIDTH ? stored : DEFAULT_WIDTH
  } catch {
    return DEFAULT_WIDTH
  }
}

const storeWidth = (value: number): void => {
  try {
    localStorage.setItem(STORAGE_KEY, String(Math.round(value)))
  } catch {
    return
  }
}

type ResizableWidth = {
  width: number
  startResize: (event: PointerEvent<HTMLDivElement>) => void
}

export const useResizableWidth = (): ResizableWidth => {
  const [width, setWidth] = useState(readStoredWidth)

  const startResize = (event: PointerEvent<HTMLDivElement>): void => {
    event.preventDefault()
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    let latest = width

    const onMove = (move: globalThis.PointerEvent): void => {
      latest = clampWidth(window.innerWidth - move.clientX)
      setWidth(latest)
    }
    const onUp = (): void => {
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', onUp)
      storeWidth(latest)
    }

    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', onUp)
  }

  return { width, startResize }
}

import { useState } from 'react'
import type { PointerEvent } from 'react'

const STORAGE_KEY = 'sheet-height'
const MIN_HEIGHT = 240
const DEFAULT_HEIGHT = 420
const MAX_VIEWPORT_RATIO = 0.92

const clampHeight = (value: number): number =>
  Math.min(Math.max(value, MIN_HEIGHT), window.innerHeight * MAX_VIEWPORT_RATIO)

const readStoredHeight = (): number => {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY))
    return stored >= MIN_HEIGHT ? stored : DEFAULT_HEIGHT
  } catch {
    return DEFAULT_HEIGHT
  }
}

const storeHeight = (value: number): void => {
  try {
    localStorage.setItem(STORAGE_KEY, String(Math.round(value)))
  } catch {
    return
  }
}

type ResizableHeight = {
  height: number
  startResize: (event: PointerEvent<HTMLDivElement>) => void
}

export const useResizableHeight = (): ResizableHeight => {
  const [height, setHeight] = useState(readStoredHeight)

  const startResize = (event: PointerEvent<HTMLDivElement>): void => {
    event.preventDefault()
    const handle = event.currentTarget
    handle.setPointerCapture(event.pointerId)
    let latest = height

    const onMove = (move: globalThis.PointerEvent): void => {
      latest = clampHeight(window.innerHeight - move.clientY)
      setHeight(latest)
    }
    const onUp = (): void => {
      handle.removeEventListener('pointermove', onMove)
      handle.removeEventListener('pointerup', onUp)
      storeHeight(latest)
    }

    handle.addEventListener('pointermove', onMove)
    handle.addEventListener('pointerup', onUp)
  }

  return { height, startResize }
}

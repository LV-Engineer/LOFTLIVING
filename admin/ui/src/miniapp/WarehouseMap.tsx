import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { useEffect, useRef } from 'react'

import { cn } from '@/lib/utils'
import type { MapView, Warehouse } from '@/miniapp/types'

type WarehouseMapProps = {
  warehouses: Warehouse[]
  selected: Warehouse | null
  onSelect: (warehouse: Warehouse) => void
  onViewChange: (view: MapView) => void
  className?: string
}

const TILES_URL = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png'
const ATTRIBUTION = '&copy; OpenStreetMap'
const DEFAULT_CENTER: L.LatLngExpression = [49.0, 31.5]
const DEFAULT_ZOOM = 6
const DEFAULT_COLOR = '#ef4444'
const SELECTED_COLOR = '#b91c1c'
const PIN_PATH =
  '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>'

const pinIcon = (selected: boolean) => {
  const size = selected ? 44 : 34
  return L.divIcon({
    className: '',
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
    html: `<div style="width:${size}px;height:${size}px;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))"><svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="${selected ? SELECTED_COLOR : DEFAULT_COLOR}" stroke="#ffffff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${PIN_PATH}</svg></div>`,
  })
}

export const WarehouseMap = ({ warehouses, selected, onSelect, onViewChange, className }: WarehouseMapProps) => {
  const container = useRef<HTMLDivElement>(null)
  const map = useRef<L.Map | null>(null)
  const layer = useRef<L.LayerGroup | null>(null)
  const onSelectRef = useRef(onSelect)
  const onViewChangeRef = useRef(onViewChange)

  useEffect(() => {
    onSelectRef.current = onSelect
    onViewChangeRef.current = onViewChange
  }, [onSelect, onViewChange])

  useEffect(() => {
    if (!container.current) return
    const instance = L.map(container.current, { zoomControl: false }).setView(DEFAULT_CENTER, DEFAULT_ZOOM)
    L.control.zoom({ position: 'topright' }).addTo(instance)
    L.tileLayer(TILES_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(instance)
    layer.current = L.layerGroup().addTo(instance)
    map.current = instance
    const emit = () => {
      const bounds = instance.getBounds()
      onViewChangeRef.current({
        south: bounds.getSouth(),
        west: bounds.getWest(),
        north: bounds.getNorth(),
        east: bounds.getEast(),
        zoom: instance.getZoom(),
      })
    }
    instance.on('moveend', emit)
    requestAnimationFrame(() => {
      instance.invalidateSize()
      emit()
    })
    return () => {
      instance.remove()
      map.current = null
      layer.current = null
    }
  }, [])

  useEffect(() => {
    if (!layer.current) return
    layer.current.clearLayers()
    const items = selected && !warehouses.some((item) => item.ref === selected.ref) ? [...warehouses, selected] : warehouses
    for (const item of items) {
      if (item.latitude === null || item.longitude === null) continue
      const isSelected = item.ref === selected?.ref
      L.marker([item.latitude, item.longitude], { icon: pinIcon(isSelected) })
        .on('click', () => onSelectRef.current(item))
        .addTo(layer.current)
    }
  }, [warehouses, selected])

  return <div ref={container} className={cn('h-full w-full', className)} />
}

export type MiniOrder = {
  number: string
  status: string
  parcelWeight: number | null
  deliveryAddress: string | null
}

export type Warehouse = {
  ref: string
  name: string
  cityName: string | null
  number: string | null
  latitude: number | null
  longitude: number | null
  maxPlaceWeight: number | null
  maxTotalWeight: number | null
}

export type MapView = {
  south: number
  west: number
  north: number
  east: number
  zoom: number
}

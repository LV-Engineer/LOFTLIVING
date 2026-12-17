export type OrderStatus =
  | 'new'
  | 'awaiting_consultation'
  | 'in_progress'
  | 'clarifying'
  | 'awaiting_payment'
  | 'production'
  | 'awaiting_delivery'
  | 'delivery'
  | 'done'
  | 'cancelled'
  | 'rejected'

export type Order = {
  id: string
  number: string
  status: OrderStatus
  categoryName: string
  isTurnkey: boolean
  parameters: string
  clientName: string
  phone: string | null
  username: string | null
  price: number | null
  suggestedPrice: number | null
  managerEmail: string | null
  paidAt: string | null
  deliveryAddress: string | null
  trackingNumber: string | null
  parcelWeight: number | null
  photoUrls: string[]
  createdAt: string
}

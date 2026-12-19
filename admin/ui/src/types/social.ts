export type SocialStatus = 'new' | 'pending_approval' | 'approved' | 'published' | 'failed'

export type SocialPost = {
  id: string
  number: number
  orderNumber: string | null
  brief: string
  photoUrl: string
  caption: string | null
  status: SocialStatus
  publishAt: string | null
  publishedAt: string | null
  error: string | null
  managerEmail: string | null
  ordersCount: number
  createdAt: string
}

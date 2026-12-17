export type SupportTopic = 'change' | 'cancel' | 'damaged' | 'other'

export type SupportStatus = 'new' | 'in_progress' | 'resolved'

export type SupportRequest = {
  id: string
  topic: SupportTopic
  status: SupportStatus
  orderNumber: string | null
  description: string
  contact: string
  photoUrls: string[]
  managerEmail: string | null
  createdAt: string
}

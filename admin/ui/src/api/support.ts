import type { SupportRequest, SupportStatus } from '@/types/support'

export const fetchSupportRequests = async (): Promise<SupportRequest[]> => {
  const response = await fetch('/api/support')
  if (!response.ok) throw new Error(`Support request failed: ${response.status}`)
  return response.json()
}

export class SupportConflictError extends Error {}

export const changeSupportStatus = async (id: string, status: SupportStatus): Promise<void> => {
  const response = await fetch(`/api/support/${id}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  })
  if (response.status === 409) throw new SupportConflictError()
  if (!response.ok) throw new Error(`Support status request failed: ${response.status}`)
}

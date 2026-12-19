import type { SocialPost } from '@/types/social'

export class SocialConflictError extends Error {}

const checkResponse = (response: Response): void => {
  if (response.status === 409) throw new SocialConflictError()
  if (!response.ok) throw new Error(`Social request failed: ${response.status}`)
}

export const fetchSocialPosts = async (): Promise<SocialPost[]> => {
  const response = await fetch('/api/social')
  if (!response.ok) throw new Error(`Social request failed: ${response.status}`)
  return response.json()
}

export const approvePost = async (id: string, caption: string, publishAt: string): Promise<void> => {
  const response = await fetch(`/api/social/${id}/approve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ caption, publishAt }),
  })
  checkResponse(response)
}

export const regeneratePost = async (id: string): Promise<void> => {
  checkResponse(await fetch(`/api/social/${id}/regenerate`, { method: 'POST' }))
}

export const deletePost = async (id: string): Promise<void> => {
  checkResponse(await fetch(`/api/social/${id}`, { method: 'DELETE' }))
}

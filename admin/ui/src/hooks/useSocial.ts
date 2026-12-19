import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

import { fetchSocialPosts } from '@/api/social'
import { REFRESH_INTERVAL_MS } from '@/lib/constants'
import type { SocialPost } from '@/types/social'

type SocialState = {
  posts: SocialPost[]
  loading: boolean
  reload: () => void
}

export const useSocial = (): SocialState => {
  const [posts, setPosts] = useState<SocialPost[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    fetchSocialPosts()
      .then(setPosts)
      .catch(() => toast.error('Не вдалося завантажити публікації'))
      .finally(() => setLoading(false))
  }, [])

  useEffect(reload, [reload])

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState === 'visible') fetchSocialPosts().then(setPosts).catch(() => undefined)
    }
    const timer = setInterval(refresh, REFRESH_INTERVAL_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  return { posts, loading, reload }
}

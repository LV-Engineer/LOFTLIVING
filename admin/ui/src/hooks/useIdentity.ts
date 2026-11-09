import { useEffect, useState } from 'react'

type Identity = {
  email: string
}

const DEV_IDENTITY: Identity = { email: 'dev@localhost' }

const IDENTITY_URL = '/cdn-cgi/access/get-identity'

export const useIdentity = (): Identity | null => {
  const [identity, setIdentity] = useState<Identity | null>(import.meta.env.DEV ? DEV_IDENTITY : null)

  useEffect(() => {
    if (import.meta.env.DEV) return
    fetch(IDENTITY_URL)
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { email?: string } | null) => {
        if (data?.email) setIdentity({ email: data.email })
      })
      .catch(() => setIdentity(null))
  }, [])

  return identity
}

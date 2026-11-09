import { LogOut } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { useIdentity } from '@/hooks/useIdentity'

const LOGOUT_URL = '/cdn-cgi/access/logout'

type UserMenuProps = {
  collapsed: boolean
}

export const UserMenu = ({ collapsed }: UserMenuProps) => {
  const identity = useIdentity()

  if (!identity) return null

  const logout = () => window.location.assign(LOGOUT_URL)

  if (collapsed) {
    return (
      <Button variant="destructive" size="icon" onClick={logout} title={`Вийти (${identity.email})`}>
        <LogOut />
      </Button>
    )
  }

  return (
    <div className="flex flex-col gap-2 text-sm">
      <span className="truncate text-muted-foreground" title={identity.email}>
        {identity.email}
      </span>
      <Button variant="destructive" size="sm" onClick={logout}>
        <LogOut />
        Вийти
      </Button>
    </div>
  )
}

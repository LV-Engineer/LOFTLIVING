import { LifeBuoy, Megaphone, Package, PanelLeftClose, PanelLeftOpen } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'

import { UserMenu } from '@/components/UserMenu'
import { Button } from '@/components/ui/button'
import { useSidebarCollapsed } from '@/hooks/useSidebarCollapsed'
import { cn } from '@/lib/utils'

const NAV = [
  { to: '/orders', label: 'Замовлення', icon: Package },
  { to: '/support', label: 'Звернення', icon: LifeBuoy },
  { to: '/social', label: 'Публікації', icon: Megaphone },
]

export const AppLayout = () => {
  const [collapsed, toggle] = useSidebarCollapsed()

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <aside
        className={cn(
          'sticky top-0 flex h-screen shrink-0 flex-col gap-4 border-r p-3 transition-[width] duration-200',
          collapsed ? 'w-16 items-center' : 'w-60',
        )}
      >
        <div className={cn('flex items-center gap-2', collapsed ? 'flex-col' : 'justify-between')}>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-lg font-semibold">LOFTLIVING</span>
              <span className="text-xs text-muted-foreground">Адміністративна панель</span>
            </div>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggle}
            title={collapsed ? 'Розгорнути панель' : 'Згорнути панель'}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
        </div>
        <nav className="flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted',
                  isActive && 'bg-muted font-medium',
                  collapsed && 'justify-center px-2',
                )
              }
            >
              <Icon className="size-4 shrink-0" />
              {!collapsed && label}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto">
          <UserMenu collapsed={collapsed} />
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-x-auto p-4">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

import { Navigate, createHashRouter } from 'react-router'

import { AppLayout } from '@/layouts/AppLayout'
import { OrdersPage } from '@/pages/OrdersPage'
import { SocialPage } from '@/pages/SocialPage'
import { SupportPage } from '@/pages/SupportPage'

export const router = createHashRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <Navigate to="/orders" replace /> },
      { path: 'orders', element: <OrdersPage /> },
      { path: 'support', element: <SupportPage /> },
      { path: 'social', element: <SocialPage /> },
    ],
  },
])

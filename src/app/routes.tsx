import type { RouteObject } from 'react-router'

import { GrnDashboard } from '../features/grn/GrnDashboard'
import { GrnDetails } from '../features/grn/GrnDetails'
import { GrnForm } from '../features/grn/GrnForm'
import { OrderDetails } from '../features/grn/OrderDetails'
import { OrderSearch } from '../features/grn/OrderSearch'
import { OrderSelect } from '../features/grn/OrderSelect'
import { LandingPage } from '../features/landing/LandingPage'
import { OrderFromMerchant } from '../features/requisitions/OrderFromMerchant'
import { RequisitionDetails } from '../features/requisitions/RequisitionDetails'
import { RequisitionForm } from '../features/requisitions/RequisitionForm'
import { RequisitionItemDetails } from '../features/requisitions/RequisitionItemDetails'
import { RequisitionsDashboard } from '../features/requisitions/RequisitionsDashboard'
import { NotFound } from '../features/settings/NotFound'
import { SettingsPage } from '../features/settings/SettingsPage'
import { WorkspacePage } from '../features/settings/WorkspacePage'

export const routes: RouteObject[] = [
  { path: '/', element: <LandingPage /> },
  { path: '/requisitions', element: <RequisitionsDashboard /> },
  { path: '/requisitions/new', element: <RequisitionForm /> },
  { path: '/requisitions/draft/:id', element: <RequisitionForm /> },
  { path: '/requisitions/:id', element: <RequisitionDetails /> },
  { path: '/requisitions/:id/items/:itemId', element: <RequisitionItemDetails /> },
  { path: '/requisitions/:id/order', element: <OrderFromMerchant /> },
  { path: '/grn', element: <GrnDashboard /> },
  { path: '/grn/search', element: <OrderSearch /> },
  { path: '/grn/orders', element: <OrderSelect /> },
  { path: '/grn/orders/:orderNumber', element: <OrderDetails /> },
  { path: '/grn/orders/:orderNumber/new', element: <GrnForm /> },
  { path: '/grn/draft/:id', element: <GrnForm /> },
  { path: '/grn/:id', element: <GrnDetails /> },
  { path: '/settings', element: <SettingsPage /> },
  { path: '/company', element: <WorkspacePage /> },
  { path: '*', element: <NotFound /> },
]

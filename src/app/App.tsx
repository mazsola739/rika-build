import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useState } from 'react'
import { createHashRouter, RouterProvider } from 'react-router'

import { ThemeProvider } from '../theme/ThemeContext'
import { AppLayout } from './AppLayout'
import { PhoneFrame } from './PhoneFrame'
import { routes } from './routes'

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: { staleTime: 60_000, refetchOnWindowFocus: false, retry: 1 },
      mutations: { retry: 0 },
    },
  })
}

// Hash routing: GitHub Pages serves only index.html, so /#/requisitions works on a reload too.
const router = createHashRouter([{ element: <AppLayout />, children: routes }])

export function App() {
  const [queryClient] = useState(createQueryClient)
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <PhoneFrame>
          <RouterProvider router={router} />
        </PhoneFrame>
      </ThemeProvider>
    </QueryClientProvider>
  )
}

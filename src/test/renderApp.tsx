import { QueryClientProvider } from '@tanstack/react-query'
import { render } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'

import { createQueryClient } from '../app/App'
import { AppLayout } from '../app/AppLayout'
import { routes } from '../app/routes'
import { ThemeProvider } from '../theme/ThemeContext'

/** Renders the real app (routes, providers) at the given URL. */
export function renderApp(url: string) {
  const router = createMemoryRouter([{ element: <AppLayout />, children: routes }], {
    initialEntries: [url],
  })
  const client = createQueryClient()
  const utils = render(
    <QueryClientProvider client={client}>
      <ThemeProvider>
        <RouterProvider router={router} />
      </ThemeProvider>
    </QueryClientProvider>,
  )
  return { ...utils, router }
}

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { ThemeProvider } from '../theme/ThemeContext'
import { Footer } from './Footer'

function renderFooter() {
  return render(
    <ThemeProvider>
      <Footer />
    </ThemeProvider>,
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('footer', () => {
  it('shows the years, the stack and the links', () => {
    renderFooter()
    expect(screen.getByText(/^2021–2026 · React, TypeScript/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /^Portfolio/ })).toHaveAttribute(
      'href',
      'https://mazsola739.github.io/mazsola739/',
    )
    expect(screen.getByRole('link', { name: /^GitHub/ })).toHaveAttribute(
      'href',
      'https://github.com/mazsola739/rika-build',
    )
    expect(screen.getByRole('link', { name: /^Sponsor me/ })).toHaveAttribute(
      'href',
      'https://mazsola739.github.io/mazsola739/support/',
    )
  })

  it('sends a message from the Contact me window', async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ success: true })))
    vi.stubGlobal('fetch', fetchMock)
    const user = userEvent.setup()
    renderFooter()

    await user.click(screen.getByRole('button', { name: 'Contact me' }))
    const dialog = screen.getByRole('dialog', { name: 'Drop me a line' })
    await user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Merlin')
    await user.type(within(dialog).getByRole('textbox', { name: 'E-mail' }), 'merlin@example.com')
    await user.type(within(dialog).getByRole('textbox', { name: 'Message' }), 'Nice castle!')
    await user.click(within(dialog).getByRole('button', { name: 'Send message' }))

    expect(await within(dialog).findByText(/Your message is on its way/)).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledOnce()
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toBe('https://api.web3forms.com/submit')
    expect(JSON.parse(String(init.body))).toMatchObject({
      name: 'Merlin',
      message: 'Nice castle!',
      subject: 'RikaBuild: a message from Merlin',
    })
  })

  it('says so when the message could not be sent', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(JSON.stringify({ success: false }))),
    )
    const user = userEvent.setup()
    renderFooter()

    await user.click(screen.getByRole('button', { name: 'Contact me' }))
    const dialog = screen.getByRole('dialog', { name: 'Drop me a line' })
    await user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Merlin')
    await user.type(within(dialog).getByRole('textbox', { name: 'E-mail' }), 'merlin@example.com')
    await user.type(within(dialog).getByRole('textbox', { name: 'Message' }), 'Hello')
    await user.click(within(dialog).getByRole('button', { name: 'Send message' }))

    expect(await within(dialog).findByText(/couldn't be sent/)).toBeInTheDocument()
  })
})

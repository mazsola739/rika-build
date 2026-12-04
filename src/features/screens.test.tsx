import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { renderApp } from '../test/renderApp'

describe('landing page', () => {
  it('shows the two tiles and opens the wish scrolls', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/')
    expect(screen.getByRole('button', { name: 'Cart arrivals' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Wish scrolls' }))
    expect(router.state.location.pathname).toBe('/requisitions')
  })
})

describe('side menu', () => {
  it('links out to the portfolio and the source code in a new tab', async () => {
    const user = userEvent.setup()
    renderApp('/requisitions')
    await user.click(await screen.findByRole('button', { name: 'Open menu' }))
    const menu = screen.getByRole('navigation', { name: 'Main menu' })

    const portfolio = within(menu).getByRole('link', { name: /^Portfolio.*new tab/ })
    expect(portfolio).toHaveAttribute('href', 'https://mazsola739.github.io/mazsola739/')
    expect(portfolio).toHaveAttribute('target', '_blank')
    expect(portfolio).toHaveAttribute('rel', 'noreferrer')

    const source = within(menu).getByRole('link', { name: /^Source code.*new tab/ })
    expect(source).toHaveAttribute('href', 'https://github.com/mazsola739/rika-build')
    expect(source).toHaveAttribute('target', '_blank')
  })

  it('opens the Contact me window', async () => {
    const user = userEvent.setup()
    renderApp('/requisitions')
    await user.click(await screen.findByRole('button', { name: 'Open menu' }))
    const menu = screen.getByRole('navigation', { name: 'Main menu' })
    await user.click(within(menu).getByRole('button', { name: /^Contact me/ }))

    const dialog = screen.getByRole('dialog', { name: 'Drop me a line' })
    expect(within(dialog).getByRole('textbox', { name: 'Message' })).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Close' }))
    expect(dialog).not.toHaveAttribute('open')
  })
})

describe('wish scrolls dashboard', () => {
  it('lists wish scrolls and filters by tab', async () => {
    const user = userEvent.setup()
    renderApp('/requisitions')
    expect(await screen.findByText('W-10433')).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Banished' }))
    await waitFor(() => expect(screen.queryByText('W-10427')).not.toBeInTheDocument())
    expect(screen.getByText('W-10430')).toBeInTheDocument()
  })

  it('shows the fairy-tale status names on the cards', async () => {
    renderApp('/requisitions')
    expect(await screen.findByText('W-10433')).toBeInTheDocument()
    expect(screen.getAllByText(/^Awaiting: \d+$/).length).toBeGreaterThan(0)
    expect(screen.queryByText(/^Pending: \d+$/)).not.toBeInTheDocument()
  })

  it('moves between tabs with the arrow keys', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/requisitions')
    const all = await screen.findByRole('tab', { name: 'All' })
    expect(all).toHaveAttribute('tabindex', '0')

    all.focus()
    await user.keyboard('{ArrowRight}')
    const sketch = screen.getByRole('tab', { name: 'Sketch' })
    expect(sketch).toHaveAttribute('aria-selected', 'true')
    expect(sketch).toHaveFocus()
    expect(router.state.location.search).toContain('tab=Draft')

    await user.keyboard('{End}')
    expect(screen.getByRole('tab', { name: 'Banished' })).toHaveFocus()
    await user.keyboard('{ArrowRight}')
    expect(screen.getByRole('tab', { name: 'All' })).toHaveAttribute('aria-selected', 'true')
  })
})

describe('new wish', () => {
  it('shows validation errors when sealing an empty form', async () => {
    const user = userEvent.setup()
    renderApp('/requisitions/new')
    const seal = await screen.findByRole('button', { name: 'Seal' })
    await user.click(seal)
    expect(await screen.findByText('Select a guild')).toBeInTheDocument()
    expect(screen.getByText('Add at least one ware')).toBeInTheDocument()
  })

  it('disables the quest picker until a guild is chosen', async () => {
    renderApp('/requisitions/new')
    const quest = await screen.findByRole('button', { name: 'Quest' })
    expect(quest).toBeDisabled()
    expect(within(quest).getByText('Please select a guild first')).toBeInTheDocument()
  })
})

describe('spellbook', () => {
  it('switches between light and dark mode', async () => {
    const user = userEvent.setup()
    const { container } = renderApp('/settings')
    const root = container.querySelector('.rb-theme')
    expect(root).toHaveAttribute('data-mode', 'light')
    expect(root).not.toHaveAttribute('data-palette')

    await user.click(await screen.findByRole('radio', { name: /Dark/ }))
    expect(root).toHaveAttribute('data-mode', 'dark')
    await user.click(screen.getByRole('radio', { name: /Light/ }))
    expect(root).toHaveAttribute('data-mode', 'light')
  })

  it('offers no colour palette switch any more', async () => {
    renderApp('/settings')
    expect(await screen.findByRole('radiogroup', { name: 'Theme' })).toBeInTheDocument()
    expect(screen.queryByRole('radiogroup', { name: 'Colour palette' })).not.toBeInTheDocument()
  })
})

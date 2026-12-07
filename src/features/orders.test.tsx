import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { renderApp } from '../test/renderApp'

describe('ordering from a merchant', () => {
  it('picks a merchant, seals the pact and follows the cart to the arrivals', async () => {
    const user = userEvent.setup()
    const { router } = renderApp('/requisitions/r-11')

    await user.click(await screen.findByRole('button', { name: 'Order from a merchant' }))
    expect(router.state.location.pathname).toBe('/requisitions/r-11/order')

    // Every blessed ware starts ticked; leaving the helmets out still keeps both merchants.
    const helmets = await screen.findByRole('checkbox', { name: /Enchanted helmet/ })
    expect(helmets).toBeChecked()
    await user.click(helmets)
    expect(helmets).not.toBeChecked()

    const merchants = await screen.findByRole('radiogroup', { name: 'Merchants' })
    expect(screen.getByRole('button', { name: 'Pick a merchant first' })).toBeDisabled()
    await user.click(within(merchants).getByRole('radio', { name: /Gnome Brickworks/ }))

    const basket = screen.getByRole('region', { name: 'Your basket' })
    expect(within(basket).getByText(/Moonsand/)).toBeInTheDocument()
    expect(within(basket).queryByText(/Enchanted helmet/)).not.toBeInTheDocument()
    // 10 × 14 + 30 × 4
    expect(within(basket).getByText('260 gold crowns')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Seal the pact · 260 gold crowns' }))
    const dialog = screen.getByRole('alertdialog', { name: 'Seal the pact' })
    await user.click(within(dialog).getByRole('button', { name: 'Seal the pact' }))

    expect(await screen.findByRole('heading', { name: 'Pact 71621 sealed' })).toBeInTheDocument()
    const journey = screen.getByRole('list', { name: "The cart's journey" })
    expect(within(journey).getAllByRole('listitem')).toHaveLength(4)

    await user.click(screen.getByRole('button', { name: 'Follow the cart' }))
    expect(router.state.location.pathname).toBe('/grn/orders/71621')
    expect(await screen.findByText('Gnome Brickworks')).toBeInTheDocument()
    expect(screen.getByRole('list', { name: "The cart's journey" })).toBeInTheDocument()

    // The new pact waits at the top of the open cart arrivals, ready for its arrival.
    await router.navigate('/grn')
    const carts = await screen.findByRole('region', { name: 'Carts on their way' })
    await user.click(within(carts).getByRole('button', { name: /Pact 71621/ }))
    await user.click(await screen.findByRole('button', { name: 'Continue' }))
    expect(router.state.location.pathname).toBe('/grn/orders/71621/new')
  })

  it('marks the ordered wares as sent by owl', async () => {
    const user = userEvent.setup()
    renderApp('/requisitions/r-6/order')
    await user.click(await screen.findByRole('radio', { name: /Dwarven Forge/ }))
    await user.click(screen.getByRole('button', { name: /^Seal the pact/ }))
    await user.click(
      within(screen.getByRole('alertdialog')).getByRole('button', { name: 'Seal the pact' }),
    )
    await user.click(await screen.findByRole('button', { name: 'Back to the wish scroll' }))
    expect(await screen.findByText('Dwarf steel rod 12 mm, 6 m')).toBeInTheDocument()
    expect(screen.getAllByText('Sent by owl')).toHaveLength(2)
    expect(screen.queryByRole('button', { name: 'Order from a merchant' })).not.toBeInTheDocument()
  })
})

describe('golems', () => {
  it('summons a golem from its ware page', async () => {
    // With reduced motion the change is instant, so the test does not wait for the ritual.
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches: query.includes('reduce'),
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    }))
    const user = userEvent.setup()
    renderApp('/requisitions/r-2/items/ri-4')
    await user.click(await screen.findByRole('button', { name: 'Summon the golem' }))
    expect(await screen.findByRole('button', { name: 'Release the golem' })).toBeInTheDocument()
    expect(screen.getByText('Summoned', { selector: 'span' })).toBeInTheDocument()
    expect(await screen.findByText(/has arrived and is ready to work/)).toBeInTheDocument()
  })
})

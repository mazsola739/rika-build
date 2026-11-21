import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'

import { renderApp } from '../test/renderApp'
import { addDays, formatDayLong, fromIsoDate, today, toIsoDate } from '../utils/date'

async function openRequiredDate() {
  const user = userEvent.setup()
  renderApp('/requisitions/new')
  await user.click(await screen.findByRole('button', { name: 'Required arrival date: not set' }))
  const dialog = await screen.findByRole('dialog', { name: 'Required arrival date' })
  return { user, dialog }
}

describe('date field', () => {
  it('picks a day from the English calendar', async () => {
    const { user, dialog } = await openRequiredDate()
    expect(within(dialog).getByRole('button', { name: formatDayLong(today()) })).toHaveAttribute(
      'aria-current',
      'date',
    )

    await user.click(within(dialog).getByRole('button', { name: 'Next month' }))
    const now = fromIsoDate(today())
    const target = toIsoDate(new Date(now.getFullYear(), now.getMonth() + 1, 15))
    await user.click(within(dialog).getByRole('button', { name: formatDayLong(target) }))

    expect(
      screen.getByRole('button', { name: `Required arrival date: ${formatDayLong(target)}` }),
    ).toBeInTheDocument()
  })

  it('keeps days before the minimum out of reach', async () => {
    const { dialog } = await openRequiredDate()
    expect(within(dialog).getByRole('button', { name: 'Previous month' })).toBeDisabled()
    const yesterday = within(dialog).queryByRole('button', {
      name: formatDayLong(addDays(today(), -1)),
    })
    if (yesterday) expect(yesterday).toBeDisabled()
  })

  it('moves between days with the arrow keys', async () => {
    const { user, dialog } = await openRequiredDate()
    within(dialog)
      .getByRole('button', { name: formatDayLong(today()) })
      .focus()
    await user.keyboard('{ArrowDown}')
    expect(screen.getByRole('button', { name: formatDayLong(addDays(today(), 7)) })).toHaveFocus()
  })
})

import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import i18n from '../i18n'
import Gallery from './Gallery'

const press = (key, options) => fireEvent.keyDown(document.activeElement, { key, ...options })

describe('gallery lightbox focus', () => {
  beforeEach(async () => {
    await i18n.changeLanguage('en')
  })

  afterEach(cleanup)

  function open() {
    render(<Gallery />)
    const opener = screen.getAllByRole('button', { name: /Open illustration/i })[1]
    fireEvent.click(opener)
    return { opener, dialog: screen.getByRole('dialog') }
  }

  it('moves focus into the dialog', () => {
    const { dialog } = open()
    expect(dialog.contains(document.activeElement)).toBe(true)
  })

  it('keeps Tab inside the dialog in both directions', () => {
    const { dialog } = open()
    const buttons = [...dialog.querySelectorAll('button')]

    press('Tab', { shiftKey: true })
    expect(document.activeElement).toBe(buttons.at(-1))

    press('Tab')
    expect(document.activeElement).toBe(buttons[0])
  })

  it('returns focus to the picture that opened it', () => {
    const { opener } = open()
    press('Escape')
    expect(document.activeElement).toBe(opener)
  })
})

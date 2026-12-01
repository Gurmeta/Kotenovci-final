import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import i18n, { LANGUAGES } from '../i18n'
import Footer from '../components/Footer'
import AboutVillage from './AboutVillage'
import Attractions from './Attractions'
import Contacts from './Contacts'
import Gallery from './Gallery'
import Home from './Home'

const VIEWS = { Home, AboutVillage, Attractions, Gallery, Contacts, Footer }

describe.each(LANGUAGES.map((l) => l.code))('rendered text (%s)', (lang) => {
  beforeEach(async () => {
    await i18n.changeLanguage(lang)
  })

  afterEach(() => {
    cleanup()
  })

  it.each(Object.keys(VIEWS))('%s has no unfilled placeholders', (name) => {
    const View = VIEWS[name]
    const { container } = render(
      <MemoryRouter>
        <View />
      </MemoryRouter>,
    )
    expect(container.innerHTML).not.toContain('{{')
  })
})

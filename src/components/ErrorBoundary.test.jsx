import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import ErrorBoundary from './ErrorBoundary'

const t = (key) => key

function Page({ broken = false }) {
  if (broken) throw new Error('boom')
  return <p>page content</p>
}

describe('ErrorBoundary', () => {
  afterEach(() => {
    cleanup()
    vi.restoreAllMocks()
  })

  it('renders the page when nothing throws', () => {
    render(
      <ErrorBoundary t={t} resetKey="/">
        <Page />
      </ErrorBoundary>,
    )
    expect(screen.getByText('page content')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('shows the message on error and recovers on the next route', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { rerender } = render(
      <ErrorBoundary t={t} resetKey="/a">
        <Page broken />
      </ErrorBoundary>,
    )
    expect(screen.getByRole('alert').textContent).toContain('error.title')

    rerender(
      <ErrorBoundary t={t} resetKey="/b">
        <Page />
      </ErrorBoundary>,
    )
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.getByText('page content')).toBeTruthy()
  })
})

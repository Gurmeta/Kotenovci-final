import { Component } from 'react'

/**
 * Shows a short message instead of a blank screen when a page fails to render
 * or its code fails to load. It wraps only the page content, so the header and
 * footer stay usable; changing `resetKey` (the route) clears the error.
 */
export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  static getDerivedStateFromProps({ resetKey }, state) {
    return resetKey === state.resetKey ? null : { resetKey, error: null }
  }

  render() {
    const { children, t } = this.props
    if (!this.state.error) return children

    return (
      <section className="section page-section" role="alert">
        <div className="container container--narrow">
          <h1 className="page-title">{t('error.title')}</h1>
          <p className="section__lead">{t('error.body')}</p>
          <div className="button-row">
            <button type="button" className="button" onClick={() => window.location.reload()}>
              {t('error.reload')}
            </button>
          </div>
        </div>
      </section>
    )
  }
}

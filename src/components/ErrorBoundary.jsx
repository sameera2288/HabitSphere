import { Component } from 'react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    // Keep failure visible in console without crashing the entire tab silently
    console.error('HabitSphere encountered a rendering error:', error)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page-scroll" style={{ display: 'grid', placeItems: 'center', minHeight: '100vh', padding: 24 }}>
          <section className="card" style={{ maxWidth: 420, textAlign: 'center', padding: 28 }}>
            <h2 style={{ marginBottom: 8 }}>Something went wrong</h2>
            <p style={{ color: 'var(--muted)', marginBottom: 18 }}>
              HabitSphere hit an unexpected error. Your saved data is safe on this device.
            </p>
            <button
              className="button button-primary"
              type="button"
              onClick={() => window.location.reload()}
            >
              Reload HabitSphere
            </button>
          </section>
        </div>
      )
    }
    return this.props.children
  }
}

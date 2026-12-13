import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'An unexpected error occurred.' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('Application ErrorBoundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      const isModuleFetchError = /dynamically imported module|ChunkLoadError|module script/i.test(
        this.state.message
      );
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 24,
            textAlign: 'center',
            background: 'var(--color-background)',
            color: 'var(--color-text)'
          }}
        >
          <h1 style={{ marginBottom: 8 }}>
            {isModuleFetchError ? 'Session update required' : 'Something went wrong'}
          </h1>
          <p style={{ color: 'var(--color-muted)', maxWidth: 480, marginBottom: 20 }}>
            {isModuleFetchError
              ? 'A newer version of this studio page is available. Reload to continue seamlessly.'
              : this.state.message}
          </p>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
            {isModuleFetchError && (
              <button
                type="button"
                className="btn"
                onClick={() => window.location.reload()}
              >
                Reload Page
              </button>
            )}
            <button
              type="button"
              className={isModuleFetchError ? 'btn-editorial-outline' : 'btn'}
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

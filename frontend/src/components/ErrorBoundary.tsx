import React from 'react';
import type { ReactNode, ReactElement } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: (error: Error, resetError: () => void) => ReactElement;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    // Could send to error tracking service here (Sentry, LogRocket, etc)
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(this.state.error!, this.resetError);
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted/50 p-4">
          <div className="max-w-md w-full">
            <div className="bg-card border-2 border-red-500/30 rounded-3xl p-8 shadow-xl">
              <div className="flex items-center justify-center w-12 h-12 mx-auto mb-4 rounded-full bg-red-500/10">
                <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>

              <h1 className="text-center text-xl font-black text-foreground mb-2">
                Something Went Wrong
              </h1>

              <p className="text-center text-sm text-muted-foreground mb-6">
                {this.state.error?.message || 'An unexpected error occurred'}
              </p>

              <details className="mb-6 text-xs text-muted-foreground bg-muted/50 rounded-lg p-3 max-h-32 overflow-y-auto">
                <summary className="cursor-pointer font-semibold text-foreground">
                  Error Details
                </summary>
                <pre className="mt-2 whitespace-pre-wrap break-words font-mono text-[10px]">
                  {this.state.error?.stack}
                </pre>
              </details>

              <button
                onClick={this.resetError}
                className="w-full px-4 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-all cursor-pointer"
              >
                Try Again
              </button>

              <button
                onClick={() => window.location.href = '/'}
                className="w-full mt-3 px-4 py-3 rounded-xl border border-border bg-background text-foreground font-bold text-sm transition-all cursor-pointer hover:bg-muted"
              >
                Go Home
              </button>
            </div>

            <p className="text-center text-[11px] text-muted-foreground mt-4">
              If this problem persists, please contact support
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

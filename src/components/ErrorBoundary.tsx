import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error?.message || 'An unexpected application error occurred.',
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    console.error('Sanaish gifts ErrorBoundary caught:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, errorMessage: '' });
  };

  render() {
    if (this.state.hasError) {
      let friendlyMessage = this.state.errorMessage;
      try {
        const parsed = JSON.parse(this.state.errorMessage);
        if (parsed && typeof parsed.error === 'string') {
          friendlyMessage = `Data sync notice (${parsed.operationType}): ${parsed.error}`;
        }
      } catch {
        // Keep original string if not JSON
      }

      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-white dark:bg-black text-black dark:text-white">
          <div className="max-w-md w-full rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 p-6 space-y-4">
            <div className="flex items-center gap-3 text-black dark:text-white">
              <AlertTriangle className="w-5 h-5 shrink-0 text-red-600" />
              <h2 className="font-display text-lg font-semibold">Something interrupted your session</h2>
            </div>
            <p className="text-sm text-neutral-600 dark:text-neutral-400 leading-relaxed break-words">
              {friendlyMessage}
            </p>
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl bg-black dark:bg-white text-white dark:text-black text-sm font-medium hover:bg-pink-600 hover:text-white transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Return to Sanaish gifts</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

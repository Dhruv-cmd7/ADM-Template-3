import React from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full flex items-center justify-center p-6 bg-[#f8f9fa] dark:bg-[#0c0d12] text-[#111111] dark:text-zinc-100">
          <div className="w-full max-w-[420px] rounded-[24px] p-6 border border-gray-200 dark:border-[#222634] bg-white dark:bg-[#12141C] text-center shadow-xl">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-500 flex items-center justify-center mx-auto mb-3">
              <AlertTriangle size={22} />
            </div>
            <h2 className="text-[16px] font-bold mb-1">Something went wrong</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-5">
              {this.state.error?.message || 'An unexpected UI rendering error occurred.'}
            </p>
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, error: null })}
              className="h-[38px] px-5 rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw size={13} />
              <span>Reload View</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

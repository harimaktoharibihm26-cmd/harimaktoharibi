import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { formatFriendlyFirestoreError } from '../lib/firebase';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: formatFriendlyFirestoreError(error),
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Unhandled UI Error:', error);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen glass-canvas flex items-center justify-center p-6">
          <div className="max-w-md w-full glass-card rounded-3xl p-6 text-center">
            <div className="mx-auto w-12 h-12 rounded-2xl bg-red-50/90 dark:bg-red-500/20 border border-red-200/70 dark:border-red-400/30 flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white mb-2">
              Terjadi Kendala Aplikasi
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mb-5 leading-relaxed">
              {this.state.message || 'Gagal memuat tampilan aplikasi. Silakan muat ulang halaman.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white glass-btn-primary rounded-xl transition-all cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

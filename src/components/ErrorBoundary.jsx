import { Component } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

/** Error boundary agar error audio/IndexedDB tidak meruntuhkan seluruh app. */
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info?.componentStack);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex h-screen items-center justify-center bg-bg p-6">
          <div className="w-full max-w-lg rounded-2xl border border-danger/30 bg-surface p-8 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-danger/15 text-danger">
              <AlertTriangle size={28} />
            </div>
            <h1 className="mt-4 text-xl font-bold text-text">Terjadi Kesalahan</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Aplikasi mengalami error yang tidak terduga: {String(this.state.error?.message || this.state.error)}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mx-auto mt-6 flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent/90 active:scale-95"
            >
              <RotateCcw size={16} />
              Muat Ulang Aplikasi
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

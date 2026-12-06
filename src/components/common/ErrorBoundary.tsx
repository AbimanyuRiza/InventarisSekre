import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error("[ErrorBoundary] Uncaught error:", error, info.componentStack);
  }

  render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <div className="card-kawaii max-w-md w-full p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-3xl bg-danger/25 text-danger-foreground flex items-center justify-center mx-auto">
              <AlertTriangle size={32} />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-foreground">
                Ups, terjadi kendala tak terduga
              </h1>
              <p className="text-sm text-muted-foreground">
                Aplikasi mengalami error sementara. Klik tombol di bawah untuk
                memuat ulang halaman.
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="btn-kawaii inline-flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-kawaii-skyblue text-white font-bold"
            >
              <RotateCcw size={16} />
              Muat Ulang Halaman
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

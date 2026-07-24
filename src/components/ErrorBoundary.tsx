import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col items-center justify-center gap-3 px-6 text-center">
          <p className="text-sm font-medium text-ink">Something went wrong.</p>
          <p className="text-xs text-ink/50">{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-2 rounded-full border border-ink px-4 py-2 text-sm text-ink"
          >
            Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

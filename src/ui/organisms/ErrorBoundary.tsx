"use client";

import * as React from "react";

type Props = {
  name: string;
  fallback: React.ReactNode;
  children: React.ReactNode;
};

type State = { hasError: boolean };

export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: unknown): void {
    // Intentionally minimal: wiring to Datadog/Sentry belongs in adapters/observability.
    console.error({ organism: this.props.name, error });
  }

  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}


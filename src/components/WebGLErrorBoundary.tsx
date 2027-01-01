import { Component, type ErrorInfo, type ReactNode } from "react"

interface WebGLErrorBoundaryProps {
  children: ReactNode
  fallback: ReactNode
  onError?: (error: Error) => void
}

interface WebGLErrorBoundaryState {
  hasError: boolean
}

/**
 * Catches WebGL / Three.js initialization or shader compilation crashes and
 * renders a graceful HTML fallback (typically ClassicView) instead of crashing.
 */
export class WebGLErrorBoundary extends Component<
  WebGLErrorBoundaryProps,
  WebGLErrorBoundaryState
> {
  state: WebGLErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): WebGLErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    this.props.onError?.(error)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback
    }
    return this.props.children
  }
}

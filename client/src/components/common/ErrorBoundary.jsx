import React from 'react';
import { Button } from './Button';
import './ErrorBoundary.css';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('SkillSwap ErrorBoundary caught an error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-boundary">
          <div className="error-boundary__icon">⚠️</div>
          <h2 className="error-boundary__title">
            Something went wrong
          </h2>
          <p className="error-boundary__description">
            An unexpected error occurred while rendering this page. You can try refreshing the page or navigating back.
          </p>
          <div className="error-boundary__actions">
            <Button variant="primary" onClick={this.handleReload}>
              Refresh Page
            </Button>
            <Button variant="secondary" onClick={() => (window.location.href = '/')}>
              Go Home
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

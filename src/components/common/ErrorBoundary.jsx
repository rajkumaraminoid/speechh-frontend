import { Component } from 'react';
import { RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'An unexpected error occurred.' };
  }

  retry = () => {
    this.setState({ hasError: false, message: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="card mx-auto my-12 max-w-lg p-6 text-center">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Something went wrong</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{this.state.message}</p>
          <button type="button" className="btn-primary mt-4 inline-flex items-center gap-2" onClick={this.retry}>
            <RefreshCw size={15} />
            Retry
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

import {Component, type ErrorInfo, type ReactNode} from 'react';
import {RotateCcw} from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  };

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'Something unexpected happened.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Reel Diary error boundary caught:', error, info);
  }

  handleReload = () => {
    this.setState({hasError: false, message: ''});
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    let friendly = this.state.message;
    try {
      const parsed = JSON.parse(this.state.message);
      if (parsed && parsed.error && parsed.operationType) {
        friendly = `We could not complete "${parsed.operationType}" on ${parsed.path || 'data'}: ${parsed.error}`;
      }
    } catch {
      // plain error text
    }

    return (
      <div className="min-h-screen bg-[#FAF5EC] text-[#2F2520] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#FFFDF9] rounded-2xl p-8 shadow-[0_18px_40px_-16px_rgba(47,37,32,0.2)] border border-[#E2D6C7]">
          <h1 className="font-[Fraunces] text-2xl font-semibold text-[#2F2520] mb-2">
            A page slipped loose
          </h1>
          <p className="text-sm text-[#6B5B53] leading-relaxed mb-6">{friendly}</p>
          <button
            type="button"
            onClick={this.handleReload}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#9A4E50] hover:bg-[#833F41] text-white text-sm font-medium transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Reload Reel Diary
          </button>
        </div>
      </div>
    );
  }
}

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Terminal } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#000000] text-slate-100 flex items-center justify-center p-4 font-mono">
          <div className="max-w-md w-full bg-[#0d1117] border-2 border-red-500/85 p-6 shadow-[0_0_30px_rgba(255,0,0,0.3)]">
            <div className="flex items-center gap-3 mb-4 border-b border-[#30363d] pb-3">
              <div className="w-10 h-10 bg-red-500/20 border border-red-500 flex items-center justify-center text-red-400">
                <AlertTriangle className="w-6 h-6 animate-pulse" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-white uppercase tracking-wider">KERNEL_PANIC // 500 ERROR</h2>
                <p className="text-xs text-red-400">PAXWA.roblot Subsystem Crash</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 mb-4 font-mono leading-relaxed">
              Une exception non interceptée s'est produite dans le runtime du terminal. Les données de session sont sécurisées en mémoire locale.
            </p>

            {this.state.error && (
              <div className="mb-4 p-3 bg-[#000000] border border-[#30363d] text-[11px] text-red-300 font-mono overflow-x-auto">
                <code>{this.state.error.toString()}</code>
              </div>
            )}

            <button
              onClick={this.handleReload}
              className="w-full py-2.5 px-4 bg-[#00ff00] hover:bg-[#00dd00] text-black font-extrabold text-xs tracking-wider uppercase flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-[0_0_15px_rgba(0,255,0,0.4)]"
            >
              <RefreshCw className="w-4 h-4" />
              <span>REBOOT_SYSTEM (RELOAD)</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

import { Component, ErrorInfo, ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'حدث خطأ غير متوقع',
    };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary:', error, info);
  }

  private handleReload = () => {
    window.location.reload();
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div
          dir="rtl"
          lang="ar"
          className="min-h-screen bg-[#07070A] text-[#F5F4FA] flex items-center justify-center p-6"
        >
          <div className="max-w-lg w-full border border-[#262333] bg-[#0E0D14] rounded-lg p-8 text-center space-y-4">
            <h1 className="font-display text-2xl font-bold text-white">
              تعذر تحميل البيانات مؤقتًا
            </h1>
            <p className="text-sm text-[#ABA8B8] leading-relaxed">
              واجه الموقع خطأ أثناء الاتصال أو عرض الصفحة. يمكنك إعادة المحاولة لتحديث
              البيانات.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="px-6 py-2.5 rounded-md bg-[#7C3AED] text-sm font-semibold text-white hover:bg-[#6D28D9] transition-colors cursor-pointer min-h-[40px]"
            >
              إعادة تحميل الصفحة
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

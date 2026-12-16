import { Component, type ErrorInfo, type ReactNode } from "react";
import styles from "./ErrorBoundary.module.scss";

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

// 렌더링 중 예외가 나면 앱 전체 대신 안내 화면을 보여준다
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className={styles["error-boundary"]} role="alert">
        <h2 className={styles["error-boundary__title"]}>문제가 발생했습니다</h2>
        <p className={styles["error-boundary__desc"]}>
          페이지를 새로고침하거나 나중에 다시 시도해주세요.
        </p>
        <button
          type="button"
          className={styles["error-boundary__button"]}
          onClick={() => window.location.reload()}
        >
          새로고침
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;

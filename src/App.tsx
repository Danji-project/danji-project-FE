import { BrowserRouter } from "react-router";
import ErrorBoundary from "@/components/common/error-boundary/ErrorBoundary";
import Landing from "@/components/landing/Landing";

// WebSocketProvider는 채팅 단계(5단계)에서 추가한다
const App = () => {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Landing />
      </BrowserRouter>
    </ErrorBoundary>
  );
};

export default App;

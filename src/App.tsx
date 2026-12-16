import { BrowserRouter } from "react-router";
import ErrorBoundary from "@/components/common/error-boundary/ErrorBoundary";
import Landing from "@/components/landing/Landing";

// 채팅 WebSocket은 Provider 없이 api/chatSocket 하나를 채팅방 화면에서 연결한다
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

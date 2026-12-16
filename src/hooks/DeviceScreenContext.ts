import { createContext, useContext } from "react";

// 기기 화면(상태바·홈 인디케이터 사이 영역) 엘리먼트.
// 팝업·바텀시트·FAB는 이 엘리먼트로 포털해서, 스크롤과 무관하게 화면에 고정된다.
export const DeviceScreenContext = createContext<HTMLElement | null>(null);

export const useDeviceScreen = () => useContext(DeviceScreenContext);

import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { useDeviceScreen } from "@/hooks/DeviceScreenContext";

interface PortalProps {
  children: ReactNode;
}

// 기기 화면 영역으로 포털. 화면 엘리먼트가 아직 없으면(첫 렌더) 그리지 않는다
const Portal = ({ children }: PortalProps) => {
  const screen = useDeviceScreen();
  if (!screen) return null;
  return createPortal(children, screen);
};

export default Portal;

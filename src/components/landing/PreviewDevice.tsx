import { useState, type ReactNode } from "react";
import { DeviceScreenContext } from "@/hooks/DeviceScreenContext";
import { useIsMobile } from "@/hooks/useIsMobile";
import StatusBar from "./StatusBar";
import styles from "./PreviewDevice.module.scss";

interface PreviewDeviceProps {
  children: ReactNode;
}

// 데스크톱: 390×698 기기 프레임 + 상태바·홈 인디케이터 장식, 본문만 스크롤
// 모바일(920px 미만): 전체 화면, 상태바 대신 safe-area 여백
const PreviewDevice = ({ children }: PreviewDeviceProps) => {
  const isMobile = useIsMobile();
  const [screen, setScreen] = useState<HTMLDivElement | null>(null);

  return (
    <div
      className={`${styles["device"]} ${isMobile ? styles["device--mobile"] : ""}`}
    >
      {!isMobile && <StatusBar />}
      <div ref={setScreen} className={styles["device__screen"]}>
        <div id="device-scroll" className={styles["device__scroll"]}>
          <DeviceScreenContext value={screen}>{children}</DeviceScreenContext>
        </div>
      </div>
      {!isMobile && (
        <div className={styles["device__home-indicator"]} aria-hidden="true">
          <span />
        </div>
      )}
    </div>
  );
};

export default PreviewDevice;

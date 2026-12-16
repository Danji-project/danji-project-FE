import { useEffect, useState } from "react";
import { IoBatteryFull, IoCellular, IoWifi } from "react-icons/io5";
import styles from "./StatusBar.module.scss";

const formatTime = (date: Date) =>
  `${date.getHours() % 12 || 12}:${String(date.getMinutes()).padStart(2, "0")}`;

// 데스크톱 기기 프레임 장식용 상태바 (실제 모바일에서는 그리지 않음)
const StatusBar = () => {
  const [time, setTime] = useState(() => formatTime(new Date()));

  useEffect(() => {
    const timer = setInterval(() => setTime(formatTime(new Date())), 10_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className={styles["status-bar"]} aria-hidden="true">
      <span className={styles["status-bar__time"]}>{time}</span>
      <span className={styles["status-bar__notch"]} />
      <span className={styles["status-bar__icons"]}>
        <IoCellular />
        <IoWifi />
        <IoBatteryFull className={styles["status-bar__battery"]} />
      </span>
    </div>
  );
};

export default StatusBar;

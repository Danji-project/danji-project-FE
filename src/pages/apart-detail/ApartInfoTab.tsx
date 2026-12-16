import { useState } from "react";
import { IoBusiness, IoChatbubbles } from "react-icons/io5";
import { useLocation, useNavigate } from "react-router";
import BottomSheet from "@/components/common/bottom-sheet/BottomSheet";
import Button from "@/components/common/button/Button";
import { useAuthStore } from "@/stores/useAuthStore";
import { useApartDetail } from "./apartDetailContext";
import styles from "./ApartInfoTab.module.scss";

const formatCount = (value: number | null | undefined, unit: string) =>
  value == null ? "-" : `${value.toLocaleString()}${unit}`;

// 단지상세 `정보` 탭: 단지 사진, 정보 카드, 단지 채팅 참여
const ApartInfoTab = () => {
  const { apartment } = useApartDetail();
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const navigate = useNavigate();
  const location = useLocation();
  const [chatSheetOpen, setChatSheetOpen] = useState(false);

  const rows: [string, string][] = [
    ["단지명", apartment.name],
    ["지역", apartment.region || "-"],
    ["주소", apartment.location || "-"],
    ["세대 수", formatCount(apartment.totalUnit, "세대")],
    ["동 수", formatCount(apartment.buildingCount, "개동")],
    ["동 범위", apartment.buildingRange || "-"],
    ["주차 대수", formatCount(apartment.parkingCapacity, "대")],
  ];

  const openChat = () => {
    if (!isLoggedIn) {
      navigate("/login", { state: { from: location.pathname } });
      return;
    }
    setChatSheetOpen(true);
  };

  // 채팅방 입장(STOMP 구독)은 5단계 채팅 화면에서 처리한다
  const joinChat = () => {
    setChatSheetOpen(false);
    navigate(`/chatting?roomId=${apartment.chatroomId}`);
  };

  return (
    <div className={styles["apart-info"]}>
      <div className={styles["apart-info__photo"]}>
        {apartment.fileUrl ? (
          <img src={apartment.fileUrl} alt={`${apartment.name} 단지 사진`} />
        ) : (
          <IoBusiness className={styles["apart-info__placeholder"]} aria-hidden="true" />
        )}
      </div>

      <dl className={styles["apart-info__card"]}>
        {rows.map(([label, value]) => (
          <div key={label} className={styles["apart-info__row"]}>
            <dt className={styles["apart-info__label"]}>{label}</dt>
            <dd className={styles["apart-info__value"]}>{value}</dd>
          </div>
        ))}
      </dl>

      {apartment.chatroomId != null && (
        <Button variant="secondary" onClick={openChat}>
          <IoChatbubbles aria-hidden="true" />
          단지 채팅 참여하기
        </Button>
      )}

      <BottomSheet
        open={chatSheetOpen}
        onClose={() => setChatSheetOpen(false)}
        title="단지 채팅에 참여할까요?"
        footer={<Button onClick={joinChat}>참여하기</Button>}
      >
        <p className={styles["apart-info__sheet-text"]}>
          {apartment.name} 주민들과 실시간으로 대화할 수 있어요.
          <br />
          대화방에서는 서로 존중하는 말을 써 주세요.
        </p>
      </BottomSheet>
    </div>
  );
};

export default ApartInfoTab;

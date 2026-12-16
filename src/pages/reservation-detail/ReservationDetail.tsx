import { useState } from "react";
import { useParams } from "react-router";
import Badge from "@/components/common/badge/Badge";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import ReservationSummary from "@/components/facility/ReservationSummary";
import { useCancelReservation, useReservation } from "@/hooks/useFacilityReservation";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import { formatDateTime } from "@/utils/date";
import {
  formatReservationDate,
  formatReservationTime,
  RESERVATION_STATE_LABEL,
  RESERVATION_STATE_TONE,
  reservationState,
} from "@/utils/reservation";
import styles from "./ReservationDetail.module.scss";

// 시설 예약 상세: 예약 내용, 이용 시작 전이면 취소
const ReservationDetail = () => {
  const { reservationId } = useParams();
  const { data: reservation, error, isPending, isError } = useReservation(Number(reservationId));
  const cancel = useCancelReservation();
  const [confirmCancel, setConfirmCancel] = useState(false);
  const [notice, setNotice] = useState<{ title: string; text: string } | null>(null);

  const state = reservation ? reservationState(reservation) : null;

  const doCancel = () => {
    if (!reservation) return;
    setConfirmCancel(false);
    cancel.mutate(reservation.reservationId, {
      onSuccess: () => setNotice({ title: "예약을 취소했어요", text: "취소한 예약은 되돌릴 수 없어요." }),
      onError: (e) => setNotice({ title: "취소하지 못했어요", text: getErrorMessage(e) }),
    });
  };

  const renderBody = () => {
    if (isPending) return <p className={styles["reservation-detail__status"]}>불러오는 중…</p>;
    if (isError) {
      const status = getErrorStatus(error);
      return status === 404 || status === 403 ? (
        <ResultView tone="error" title="예약을 찾을 수 없어요" description={getErrorMessage(error)} />
      ) : (
        <ResultView tone="error" title="예약을 불러오지 못했어요" description={getErrorMessage(error)} />
      );
    }

    const current = reservationState(reservation);
    return (
      <div className={styles["reservation-detail"]}>
        <div className={styles["reservation-detail__heading"]}>
          <Badge tone={RESERVATION_STATE_TONE[current]}>{RESERVATION_STATE_LABEL[current]}</Badge>
          <h2>{reservation.facilityName}</h2>
        </div>
        <ReservationSummary
          rows={[
            ["위치", reservation.facilityLocation || "-"],
            ["날짜", formatReservationDate(reservation.date)],
            ["시간", formatReservationTime(reservation)],
            ...(reservation.seatNumber != null ? [["좌석", `${reservation.seatNumber}번`] as [string, string]] : []),
            ["예약일시", formatDateTime(reservation.createdAt)],
          ]}
        />
        {current === "upcoming" && (
          <p className={styles["reservation-detail__hint"]}>이용 시작 전까지 취소할 수 있어요.</p>
        )}
      </div>
    );
  };

  return (
    <PageLayout
      header={<Header title="예약 상세" />}
      footer={
        state === "upcoming" ? (
          <BottomCta>
            <Button variant="outline" onClick={() => setConfirmCancel(true)} disabled={cancel.isPending}>
              {cancel.isPending ? "취소하는 중…" : "예약 취소"}
            </Button>
          </BottomCta>
        ) : undefined
      }
    >
      {renderBody()}
      <Popup
        open={confirmCancel}
        title="예약을 취소할까요?"
        confirmText="예약 취소"
        cancelText="닫기"
        onConfirm={doCancel}
        onClose={() => setConfirmCancel(false)}
      >
        취소한 예약은 되돌릴 수 없어요.
      </Popup>
      <Popup open={notice != null} title={notice?.title ?? ""} onConfirm={() => setNotice(null)}>
        {notice?.text}
      </Popup>
    </PageLayout>
  );
};

export default ReservationDetail;

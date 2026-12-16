import { IoChevronForward } from "react-icons/io5";
import { Link } from "react-router";
import Badge from "@/components/common/badge/Badge";
import ResultView from "@/components/common/result-view/ResultView";
import { useMyReservations, type Reservation } from "@/hooks/useFacilityReservation";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import {
  formatReservationDate,
  formatReservationTime,
  RESERVATION_STATE_LABEL,
  RESERVATION_STATE_TONE,
  reservationState,
} from "@/utils/reservation";
import styles from "./MyReservations.module.scss";

const ReservationRow = ({ reservation }: { reservation: Reservation }) => {
  const state = reservationState(reservation);
  return (
    <Link to={`/my-reservations/${reservation.reservationId}`} className={styles["my-reservations__item"]}>
      <div className={styles["my-reservations__text"]}>
        <div className={styles["my-reservations__title"]}>
          <h3>{reservation.facilityName}</h3>
          <Badge tone={RESERVATION_STATE_TONE[state]}>{RESERVATION_STATE_LABEL[state]}</Badge>
        </div>
        <p className={styles["my-reservations__meta"]}>
          {formatReservationDate(reservation.date)} · {formatReservationTime(reservation)}
          {reservation.seatNumber != null && ` · ${reservation.seatNumber}번 좌석`}
        </p>
        {reservation.facilityLocation && (
          <p className={styles["my-reservations__location"]}>{reservation.facilityLocation}</p>
        )}
      </div>
      <IoChevronForward className={styles["my-reservations__chevron"]} aria-hidden="true" />
    </Link>
  );
};

// 내 시설 예약 내역 (이용일 최신순, 취소 포함)
const MyReservations = () => {
  const { data: reservations, error, isPending, isError } = useMyReservations();

  const renderBody = () => {
    if (isPending) return <p className={styles["my-reservations__status"]}>불러오는 중…</p>;
    if (isError) {
      return (
        <div className={styles["my-reservations__result"]}>
          <ResultView tone="error" title="예약 내역을 불러오지 못했어요" description={getErrorMessage(error)} />
        </div>
      );
    }
    if (reservations.length === 0) {
      return (
        <div className={styles["my-reservations__result"]}>
          <ResultView
            tone="error"
            title="예약 내역이 없어요"
            description="단지상세의 시설 탭에서 시설을 예약할 수 있어요."
          />
        </div>
      );
    }
    return (
      <ul>
        {reservations.map((reservation) => (
          <li key={reservation.reservationId}>
            <ReservationRow reservation={reservation} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <PageLayout padded={false} header={<Header title="시설 예약 내역" />}>
      {renderBody()}
    </PageLayout>
  );
};

export default MyReservations;

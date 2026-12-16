import type { ReactNode } from "react";
import { IoBusiness } from "react-icons/io5";
import { useNavigate, useParams } from "react-router";
import Badge from "@/components/common/badge/Badge";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import ResultView from "@/components/common/result-view/ResultView";
import { useFacilityDetail, type FacilityDetail as Facility } from "@/hooks/useFacility";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { useAuthStore } from "@/stores/useAuthStore";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import { formatFee, formatMinutes, formatOpenHours } from "@/utils/facility";
import { reservePath } from "@/utils/reservation";
import styles from "./FacilityDetail.module.scss";

type InfoRow = [label: string, value: ReactNode];

const infoRows = (facility: Facility): InfoRow[] => {
  const rows: InfoRow[] = [
    ["위치", facility.location || "-"],
    ["운영 시간", formatOpenHours(facility.openTime, facility.closeTime)],
    ["이용 요금", formatFee(facility.fee)],
    [
      "문의",
      facility.contact ? (
        <a href={`tel:${facility.contact.replace(/[^\d+]/g, "")}`}>{facility.contact}</a>
      ) : (
        "-"
      ),
    ],
  ];
  if (!facility.reservable) return rows;

  const unit = facility.reservationUnitMinutes;
  // 1회 최대 예약 시간을 생략하면 예약 단위와 같다
  const max = facility.maxReservationMinutes ?? unit;
  return [
    ...rows,
    ["예약 단위", unit ? formatMinutes(unit) : "-"],
    ["1회 최대", max ? formatMinutes(max) : "-"],
    ["좌석", facility.seatCount ? `${facility.seatCount.toLocaleString()}석` : "시간대별 1팀"],
  ];
};

const Photos = ({ facility }: { facility: Facility }) => {
  if (facility.images.length === 0) {
    return (
      <div className={styles["facility-detail__photo"]}>
        <IoBusiness className={styles["facility-detail__placeholder"]} aria-hidden="true" />
      </div>
    );
  }
  return (
    <ul className={styles["facility-detail__photos"]} aria-label="시설 사진">
      {facility.images.map((image, index) => (
        <li key={image.url} className={styles["facility-detail__photo"]}>
          <img src={image.fullUrl} alt={`${facility.name} 사진 ${index + 1}`} />
        </li>
      ))}
    </ul>
  );
};

// Figma `시설정보 상세`: 사진, 분류·예약 가능 여부, 소개, 이용 정보, 예약하기
const FacilityDetail = () => {
  const { apartmentId, facilityId } = useParams();
  const { data: facility, error, isPending, isError } = useFacilityDetail(Number(facilityId));
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  const navigate = useNavigate();

  // 예약은 로그인한 입주민만 (입주민 여부는 서버가 확인)
  const reserve = () => {
    const to = reservePath(Number(apartmentId), Number(facilityId));
    if (isLoggedIn) navigate(to);
    else navigate("/login", { state: { from: to } });
  };

  const renderBody = () => {
    if (isPending) return <p className={styles["facility-detail__status"]}>불러오는 중…</p>;
    if (isError) {
      return getErrorStatus(error) === 404 ? (
        <ResultView tone="error" title="시설을 찾을 수 없어요" description="삭제되었거나 없는 시설이에요." />
      ) : (
        <ResultView tone="error" title="시설 정보를 불러오지 못했어요" description={getErrorMessage(error)} />
      );
    }

    return (
      <div className={styles["facility-detail"]}>
        <Photos facility={facility} />

        <section className={styles["facility-detail__intro"]}>
          <div className={styles["facility-detail__badges"]}>
            {facility.category && <Badge tone="gray">{facility.category}</Badge>}
            <Badge tone={facility.reservable ? "green" : "gray"}>
              {facility.reservable ? "예약 가능" : "예약 없이 이용"}
            </Badge>
          </div>
          <h2 className={styles["facility-detail__name"]}>{facility.name}</h2>
          {facility.description && (
            <p className={styles["facility-detail__description"]}>{facility.description}</p>
          )}
        </section>

        <dl className={styles["facility-detail__card"]}>
          {infoRows(facility).map(([label, value]) => (
            <div key={label} className={styles["facility-detail__row"]}>
              <dt className={styles["facility-detail__label"]}>{label}</dt>
              <dd className={styles["facility-detail__value"]}>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    );
  };

  return (
    <PageLayout
      header={<Header title={facility?.name ?? "시설 정보"} />}
      footer={
        facility?.reservable ? (
          <BottomCta>
            <Button onClick={reserve}>예약하기</Button>
          </BottomCta>
        ) : undefined
      }
    >
      {renderBody()}
    </PageLayout>
  );
};

export default FacilityDetail;

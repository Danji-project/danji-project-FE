import { IoBusiness, IoLocationOutline, IoTimeOutline } from "react-icons/io5";
import { Link } from "react-router";
import Badge from "@/components/common/badge/Badge";
import ResultView from "@/components/common/result-view/ResultView";
import { useFacilityList, type FacilitySummary } from "@/hooks/useFacility";
import { getErrorMessage } from "@/utils/apiError";
import { facilityDetailPath, formatFee, formatOpenHours } from "@/utils/facility";
import { useApartDetail } from "./apartDetailContext";
import styles from "./FacilityTab.module.scss";

const FacilityRow = ({ facility, to }: { facility: FacilitySummary; to: string }) => (
  <Link to={to} className={styles["facility-tab__item"]}>
    <div className={styles["facility-tab__thumb"]}>
      {facility.thumbnailUrl ? (
        <img src={facility.thumbnailUrl} alt="" loading="lazy" />
      ) : (
        <IoBusiness aria-hidden="true" />
      )}
    </div>
    <div className={styles["facility-tab__text"]}>
      <div className={styles["facility-tab__title"]}>
        <h3 className={styles["facility-tab__name"]}>{facility.name}</h3>
        {facility.reservable && <Badge tone="green">예약 가능</Badge>}
      </div>
      {facility.category && <p className={styles["facility-tab__category"]}>{facility.category}</p>}
      <p className={styles["facility-tab__meta"]}>
        <IoTimeOutline aria-hidden="true" />
        <span>{formatOpenHours(facility.openTime, facility.closeTime)}</span>
        <span className={styles["facility-tab__fee"]}>{formatFee(facility.fee)}</span>
      </p>
      {facility.location && (
        <p className={styles["facility-tab__meta"]}>
          <IoLocationOutline aria-hidden="true" />
          <span>{facility.location}</span>
        </p>
      )}
    </div>
  </Link>
);

// 단지상세 `시설` 탭 (Figma `시설정보 진입`): 단지의 시설 목록
const FacilityTab = () => {
  const { apartmentId } = useApartDetail();
  const { data: facilities, error, isPending, isError } = useFacilityList(apartmentId);

  if (isPending) return <p className={styles["facility-tab__status"]}>불러오는 중…</p>;
  if (isError) {
    return (
      <div className={styles["facility-tab__result"]}>
        <ResultView tone="error" title="시설 정보를 불러오지 못했어요" description={getErrorMessage(error)} />
      </div>
    );
  }
  if (facilities.length === 0) {
    return (
      <div className={styles["facility-tab__result"]}>
        <ResultView
          tone="error"
          title="등록된 시설이 없어요"
          description="관리사무소에서 시설을 등록하면 여기에 보여요."
        />
      </div>
    );
  }

  return (
    <ul className={styles["facility-tab"]}>
      {facilities.map((facility) => (
        <li key={facility.facilityId}>
          <FacilityRow facility={facility} to={facilityDetailPath(apartmentId, facility.facilityId)} />
        </li>
      ))}
    </ul>
  );
};

export default FacilityTab;

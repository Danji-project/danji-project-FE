import { IoAdd, IoCarSportOutline, IoChevronForward } from "react-icons/io5";
import { Link, useNavigate } from "react-router";
import Badge from "@/components/common/badge/Badge";
import Button from "@/components/common/button/Button";
import ResultView from "@/components/common/result-view/ResultView";
import { useMyInfo } from "@/hooks/useMyInfo";
import { useVisitorCars, type VisitorCar } from "@/hooks/useVisitorCar";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import { formatVisitPeriod, VISITOR_STATUS_LABEL, VISITOR_STATUS_TONE } from "@/utils/visitorCar";
import styles from "./VisitorCars.module.scss";

const VisitorCarRow = ({ car }: { car: VisitorCar }) => (
  <Link to={`/visitor-car/${car.visitorCarId}`} className={styles["visitor-cars__item"]}>
    <span className={styles["visitor-cars__icon"]}>
      <IoCarSportOutline aria-hidden="true" />
    </span>
    <div className={styles["visitor-cars__text"]}>
      <div className={styles["visitor-cars__title"]}>
        <h3>{car.carNumber}</h3>
        <Badge tone={VISITOR_STATUS_TONE[car.status]}>{VISITOR_STATUS_LABEL[car.status]}</Badge>
      </div>
      <p className={styles["visitor-cars__meta"]}>{formatVisitPeriod(car.visitStartAt, car.visitEndAt)}</p>
      {(car.visitorName || car.purpose) && (
        <p className={styles["visitor-cars__sub"]}>
          {[car.visitorName, car.purpose].filter(Boolean).join(" · ")}
        </p>
      )}
    </div>
    <IoChevronForward className={styles["visitor-cars__chevron"]} aria-hidden="true" />
  </Link>
);

// Figma `방문차량 - 진입`: 내가 등록한 방문 차량 목록
const VisitorCars = () => {
  const navigate = useNavigate();
  const { data: me, isPending: mePending } = useMyInfo(true);
  const hasApartment = me?.apartmentId != null;
  const { data: cars, error, isPending, isError } = useVisitorCars();

  const renderBody = () => {
    if (mePending || isPending) return <p className={styles["visitor-cars__status"]}>불러오는 중…</p>;
    if (isError) {
      return (
        <div className={styles["visitor-cars__result"]}>
          <ResultView tone="error" title="방문 차량을 불러오지 못했어요" description={getErrorMessage(error)} />
        </div>
      );
    }
    if (cars.length === 0) {
      return (
        <div className={styles["visitor-cars__result"]}>
          {hasApartment ? (
            <ResultView
              tone="error"
              title="등록한 방문 차량이 없어요"
              description="손님이 오기 전에 차량을 등록해 두면 입차할 때 편해요."
            />
          ) : (
            <>
              <ResultView
                tone="error"
                title="등록된 단지가 없어요"
                description="방문 차량은 내 단지를 등록한 입주민만 등록할 수 있어요."
              />
              <Button onClick={() => navigate("/apart-setting")}>단지 등록하기</Button>
            </>
          )}
        </div>
      );
    }
    return (
      <ul>
        {cars.map((car) => (
          <li key={car.visitorCarId}>
            <VisitorCarRow car={car} />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <PageLayout
      padded={false}
      header={
        <Header
          title="방문 차량"
          right={
            hasApartment && (
              <button
                type="button"
                className={styles["visitor-cars__add"]}
                onClick={() => navigate("/visitor-car/new")}
              >
                <IoAdd aria-hidden="true" />
                등록
              </button>
            )
          }
        />
      }
    >
      {renderBody()}
    </PageLayout>
  );
};

export default VisitorCars;

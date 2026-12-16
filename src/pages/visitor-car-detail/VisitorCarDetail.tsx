import { useState } from "react";
import { IoCarSportOutline } from "react-icons/io5";
import { useNavigate, useParams } from "react-router";
import Badge from "@/components/common/badge/Badge";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import InfoCard from "@/components/common/info-card/InfoCard";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import { useDeleteVisitorCar, useVisitorCar } from "@/hooks/useVisitorCar";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import { formatDateTime } from "@/utils/date";
import { formatVisitPeriod, VISITOR_STATUS_LABEL, VISITOR_STATUS_TONE } from "@/utils/visitorCar";
import styles from "./VisitorCarDetail.module.scss";

// Figma `방문차량 - 상세`: 차량 정보, 삭제
const VisitorCarDetail = () => {
  const { carId } = useParams();
  const navigate = useNavigate();
  const { data: car, error, isPending, isError } = useVisitorCar(Number(carId));
  const remove = useDeleteVisitorCar();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const doDelete = () => {
    if (!car) return;
    setConfirmDelete(false);
    remove.mutate(car.visitorCarId, {
      onSuccess: () => navigate("/visitor-car", { replace: true }),
      onError: (e) => setDeleteError(getErrorMessage(e)),
    });
  };

  const renderBody = () => {
    if (isPending) return <p className={styles["visitor-car-detail__status"]}>불러오는 중…</p>;
    if (isError) {
      const status = getErrorStatus(error);
      return (
        <ResultView
          tone="error"
          title={status === 404 || status === 403 ? "방문 차량을 찾을 수 없어요" : "방문 차량을 불러오지 못했어요"}
          description={getErrorMessage(error)}
        />
      );
    }

    return (
      <div className={styles["visitor-car-detail"]}>
        <div className={styles["visitor-car-detail__plate"]}>
          <IoCarSportOutline aria-hidden="true" />
          <strong>{car.carNumber}</strong>
          <Badge tone={VISITOR_STATUS_TONE[car.status]}>{VISITOR_STATUS_LABEL[car.status]}</Badge>
        </div>
        <InfoCard
          rows={[
            ["단지", car.apartmentName],
            ["방문 기간", formatVisitPeriod(car.visitStartAt, car.visitEndAt)],
            ["방문자", car.visitorName || "-"],
            [
              "연락처",
              car.phoneNumber ? <a href={`tel:${car.phoneNumber}`}>{car.phoneNumber}</a> : "-",
            ],
            ["방문 목적", car.purpose || "-"],
            ["메모", car.memo || "-"],
            ["등록일시", formatDateTime(car.createdAt)],
          ]}
        />
      </div>
    );
  };

  return (
    <PageLayout
      header={<Header title="방문 차량" />}
      footer={
        car ? (
          <BottomCta>
            <Button variant="outline" onClick={() => setConfirmDelete(true)} disabled={remove.isPending}>
              {remove.isPending ? "삭제하는 중…" : "삭제하기"}
            </Button>
          </BottomCta>
        ) : undefined
      }
    >
      {renderBody()}
      <Popup
        open={confirmDelete}
        title="방문 차량을 삭제할까요?"
        confirmText="삭제"
        cancelText="닫기"
        onConfirm={doDelete}
        onClose={() => setConfirmDelete(false)}
      >
        삭제하면 되돌릴 수 없어요.
      </Popup>
      <Popup open={deleteError != null} title="삭제하지 못했어요" onConfirm={() => setDeleteError(null)}>
        {deleteError}
      </Popup>
    </PageLayout>
  );
};

export default VisitorCarDetail;

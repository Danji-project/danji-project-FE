import { Outlet, useLocation, useNavigate, useParams } from "react-router";
import { HttpStatus } from "@/api/types";
import ResultView from "@/components/common/result-view/ResultView";
import Tabs, { type TabItem } from "@/components/common/tabs/Tabs";
import { useApartmentInfo } from "@/hooks/useApartment";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage, getErrorStatus } from "@/utils/apiError";
import type { ApartDetailContext } from "./apartDetailContext";
import styles from "./ApartDetailLayout.module.scss";

type ApartTab = "info" | "community" | "facility" | "notice";

const TABS: TabItem<ApartTab>[] = [
  { value: "info", label: "정보" },
  { value: "community", label: "커뮤니티" },
  { value: "facility", label: "시설" },
  { value: "notice", label: "공지" },
];

const tabPath = (apartmentId: number, tab: ApartTab) =>
  tab === "info" ? `/apart-info/${apartmentId}` : `/apart-info/${apartmentId}/${tab}`;

// Figma `단지상세 - 진입` (상단 탭 4개). 탭마다 하위 라우트
const ApartDetailLayout = () => {
  const { apartmentId: idParam } = useParams();
  const apartmentId = Number(idParam);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { data: apartment, error, isPending, isError } = useApartmentInfo(apartmentId);

  const current: ApartTab =
    TABS.find((tab) => tab.value !== "info" && pathname.endsWith(`/${tab.value}`))?.value ??
    "info";

  const renderBody = () => {
    if (isError || !Number.isFinite(apartmentId)) {
      const notFound = getErrorStatus(error) === HttpStatus.NOT_FOUND || !apartmentId;
      return (
        <ResultView
          tone="error"
          title={notFound ? "단지를 찾을 수 없어요" : "단지 정보를 불러오지 못했어요"}
          description={notFound ? "주소를 다시 확인해 주세요." : getErrorMessage(error)}
        />
      );
    }
    if (isPending) {
      return <div className={styles["apart-detail__loading"]} aria-busy="true" />;
    }
    return <Outlet context={{ apartmentId, apartment } satisfies ApartDetailContext} />;
  };

  return (
    <PageLayout
      padded={false}
      header={<Header title={apartment?.name ?? "단지 정보"} onBack={() => navigate(-1)} />}
    >
      {apartment && (
        <Tabs
          items={TABS}
          value={current}
          onChange={(tab) => navigate(tabPath(apartmentId, tab), { replace: true })}
          sticky
          aria-label="단지 메뉴"
        />
      )}
      <div className={styles["apart-detail__body"]}>{renderBody()}</div>
    </PageLayout>
  );
};

export default ApartDetailLayout;

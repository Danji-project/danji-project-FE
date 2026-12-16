import { useState } from "react";
import { IoChevronForward } from "react-icons/io5";
import { Link, useNavigate } from "react-router";
import Button from "@/components/common/button/Button";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import Avatar from "@/components/community/Avatar";
import { useLogout } from "@/hooks/useLogout";
import { useDeleteMemberApartment } from "@/hooks/useMemberApartment";
import { carNumbersOf, useMyInfo } from "@/hooks/useMyInfo";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import styles from "./MyPage.module.scss";

const MENU = [
  { label: "즐겨찾기", to: "/bookmarks" },
  { label: "시설 예약 내역", to: "/my-reservations" },
  { label: "방문 차량", to: "/visitor-car" },
  { label: "채팅", to: "/chatting" },
  { label: "설정", to: "/settings" },
];

// Figma `마이페이지 - 진입`, `등록단지없을경우`, `단지 등록 해제`
const MyPage = () => {
  const navigate = useNavigate();
  const { data: me, error, isPending, isError } = useMyInfo(true);
  const deleteApartment = useDeleteMemberApartment();
  const logout = useLogout();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  if (isPending) return <PageLayout header={<Header title="마이페이지" />}>{null}</PageLayout>;
  if (isError) {
    return (
      <PageLayout header={<Header title="마이페이지" />}>
        <ResultView tone="error" title="내 정보를 불러오지 못했어요" description={getErrorMessage(error)} />
      </PageLayout>
    );
  }

  const cars = carNumbersOf(me);
  const residence = [
    me.building && `${me.building}동`,
    me.unit && `${me.unit}호`,
  ]
    .filter(Boolean)
    .join(" ");

  const removeApartment = () => {
    if (!me.memberApartmentId) return;
    deleteApartment.mutate(me.memberApartmentId, {
      onSuccess: () => {
        setConfirmDelete(false);
        setNotice("단지 등록을 해제했어요.");
      },
      onError: (e) => {
        setConfirmDelete(false);
        setNotice(getErrorMessage(e));
      },
    });
  };

  return (
    <PageLayout header={<Header title="마이페이지" />}>
      <div className={styles["my-page"]}>
        <section className={styles["my-page__profile"]} aria-label="내 프로필">
          <Avatar src={me.fileId} size={64} />
          <div className={styles["my-page__profile-text"]}>
            <strong>{me.nickname}</strong>
            <span>
              {me.name} · {me.email}
            </span>
          </div>
          <Button size="m" variant="outline" fullWidth={false} onClick={() => navigate("/my-page/profile")}>
            프로필 수정
          </Button>
        </section>

        <section className={styles["my-page__card"]} aria-labelledby="my-apart-title">
          <div className={styles["my-page__card-head"]}>
            <h2 id="my-apart-title">내 단지</h2>
            {me.apartmentId && (
              <Link to="/apart-setting" className={styles["my-page__card-link"]}>
                수정
              </Link>
            )}
          </div>

          {me.apartmentId ? (
            <>
              <Link to={`/apart-info/${me.apartmentId}`} className={styles["my-page__apart-name"]}>
                {me.apartmentName}
                <IoChevronForward aria-hidden="true" />
              </Link>
              <p className={styles["my-page__apart-location"]}>{me.location ?? me.region}</p>
              <dl className={styles["my-page__info"]}>
                <div>
                  <dt>동·호수</dt>
                  <dd>{residence || "-"}</dd>
                </div>
                <div>
                  <dt>입주일</dt>
                  <dd>{me.moveInDate?.replaceAll("-", ".") ?? "-"}</dd>
                </div>
                <div>
                  <dt>세대원 수</dt>
                  <dd>{me.numberOfResidents != null ? `${me.numberOfResidents}명` : "-"}</dd>
                </div>
                <div>
                  <dt>차량</dt>
                  <dd>{cars.length > 0 ? cars.join(", ") : "-"}</dd>
                </div>
              </dl>
              <button
                type="button"
                className={styles["my-page__unregister"]}
                onClick={() => setConfirmDelete(true)}
              >
                단지 등록 해제
              </button>
            </>
          ) : (
            <div className={styles["my-page__empty"]}>
              <p>등록된 단지가 없어요.</p>
              <p>내 단지를 등록하면 커뮤니티와 단지 채팅을 바로 쓸 수 있어요.</p>
              <Button size="m" onClick={() => navigate("/apart-setting")}>
                내 단지 등록하기
              </Button>
            </div>
          )}
        </section>

        <ul className={styles["my-page__menu"]}>
          {MENU.map((item) => (
            <li key={item.to}>
              <Link to={item.to}>
                {item.label}
                <IoChevronForward aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>

        <button
          type="button"
          className={styles["my-page__logout"]}
          disabled={logout.isPending}
          onClick={() => logout.mutate(undefined, { onSettled: () => navigate("/", { replace: true }) })}
        >
          로그아웃
        </button>
      </div>

      <Popup
        open={confirmDelete}
        title="단지 등록을 해제할까요?"
        cancelText="취소"
        confirmText="해제"
        confirmDisabled={deleteApartment.isPending}
        onClose={() => setConfirmDelete(false)}
        onConfirm={removeApartment}
      >
        입력한 동·호수, 입주일, 차량 정보도 함께 지워져요.
      </Popup>

      <Popup open={notice !== null} title={notice ?? ""} onConfirm={() => setNotice(null)} />
    </PageLayout>
  );
};

export default MyPage;

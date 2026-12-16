import { useSearchParams } from "react-router";
import Tabs from "@/components/common/tabs/Tabs";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import FindIdForm from "./FindIdForm";
import FindPasswordForm from "./FindPasswordForm";

type FindTab = "id" | "password";

const TAB_ITEMS: { value: FindTab; label: string }[] = [
  { value: "id", label: "아이디 찾기" },
  { value: "password", label: "비밀번호 찾기" },
];

// Figma: FindID 진입 / 비밀번호 찾기. 탭은 ?tab=password 로 유지 (뒤로가기·링크 공유)
const FindAccount = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const tab: FindTab = searchParams.get("tab") === "password" ? "password" : "id";

  const handleTabChange = (next: FindTab) => {
    setSearchParams(next === "password" ? { tab: "password" } : {}, { replace: true });
  };

  return (
    <PageLayout
      padded={false}
      header={
        <>
          <Header title="계정 찾기" />
          <Tabs items={TAB_ITEMS} value={tab} onChange={handleTabChange} sticky aria-label="계정 찾기" />
        </>
      }
    >
      {/* key로 탭을 바꿀 때 입력값 초기화 */}
      {tab === "id" ? <FindIdForm key="id" /> : <FindPasswordForm key="password" />}
    </PageLayout>
  );
};

export default FindAccount;

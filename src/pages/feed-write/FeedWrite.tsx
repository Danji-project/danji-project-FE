import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import BottomCta from "@/components/common/bottom-cta/BottomCta";
import Button from "@/components/common/button/Button";
import InputField from "@/components/common/input-field/InputField";
import Popup from "@/components/common/popup/Popup";
import ResultView from "@/components/common/result-view/ResultView";
import { useCreateFeed, useFeedDetail, useUpdateFeed, type FeedDetail } from "@/hooks/useFeeds";
import Header from "@/layouts/Header";
import PageLayout from "@/layouts/PageLayout";
import { getErrorMessage } from "@/utils/apiError";
import { feedDetailPath } from "@/utils/feedPath";
import { findForbiddenWords } from "@/utils/forbiddenWords";
import ImagePicker, { type ExistingImage } from "./ImagePicker";
import styles from "./FeedWrite.module.scss";

const TITLE_MAX_LENGTH = 50;
const CONTENTS_MAX_LENGTH = 2000;

// Figma `커뮤니티 글작성 진입`, `금칙어 포함`, `작성완료`. feedId가 있으면 수정
const FeedWrite = () => {
  const params = useParams();
  const apartmentId = Number(params.apartmentId);
  const feedId = params.feedId ? Number(params.feedId) : null;
  const detail = useFeedDetail(feedId ?? 0);

  if (feedId === null) return <FeedWriteForm apartmentId={apartmentId} />;

  if (detail.isPending) return <PageLayout header={<Header title="글 수정" />}>{null}</PageLayout>;
  if (detail.isError || !detail.data.isAuthor) {
    return (
      <PageLayout header={<Header title="글 수정" />}>
        <ResultView
          tone="error"
          title="글을 수정할 수 없어요"
          description={detail.isError ? getErrorMessage(detail.error) : "내가 쓴 글만 수정할 수 있어요."}
        />
      </PageLayout>
    );
  }

  return <FeedWriteForm apartmentId={apartmentId} original={detail.data} />;
};

interface FeedWriteFormProps {
  apartmentId: number;
  /** 수정할 글 */
  original?: FeedDetail;
}

const FeedWriteForm = ({ apartmentId, original }: FeedWriteFormProps) => {
  const navigate = useNavigate();
  const isEdit = !!original;
  const createFeed = useCreateFeed(apartmentId);
  const updateFeed = useUpdateFeed(original?.feedId ?? 0);

  const [title, setTitle] = useState(original?.title ?? "");
  const [contents, setContents] = useState(original?.contents ?? "");
  const [existing, setExisting] = useState<ExistingImage[]>(original?.s3ObjectResponseDtoList ?? []);
  const [deleteFileUrls, setDeleteFileUrls] = useState<string[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [createdId, setCreatedId] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const forbidden = findForbiddenWords(title, contents);
  const pending = createFeed.isPending || updateFeed.isPending;
  const canSubmit = title.trim() !== "" && contents.trim() !== "" && forbidden.length === 0 && !pending;

  const detailPath = (id: number) => feedDetailPath(id, apartmentId);

  const submit = () => {
    if (!canSubmit) return;
    const form = { title: title.trim(), contents: contents.trim(), files };
    const onError = (error: unknown) => setErrorMessage(getErrorMessage(error));

    if (original) {
      updateFeed.mutate(
        { ...form, deleteFileUrls },
        { onSuccess: () => navigate(detailPath(original.feedId), { replace: true }), onError }
      );
    } else {
      createFeed.mutate(form, { onSuccess: setCreatedId, onError });
    }
  };

  if (createdId !== null) {
    return (
      <PageLayout
        header={<Header title="글쓰기" showBack={false} />}
        footer={
          <BottomCta>
            <Button onClick={() => navigate(detailPath(createdId), { replace: true })}>
              작성한 글 보기
            </Button>
          </BottomCta>
        }
      >
        <ResultView title="글을 올렸어요" description="이웃들의 댓글을 기다려 보세요." />
      </PageLayout>
    );
  }

  return (
    <PageLayout
      header={<Header title={isEdit ? "글 수정" : "글쓰기"} />}
      footer={
        <BottomCta>
          <Button onClick={submit} disabled={!canSubmit}>
            {isEdit ? "수정하기" : "등록하기"}
          </Button>
        </BottomCta>
      }
    >
      <div className={styles["feed-write"]}>
        <InputField
          label="제목"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={TITLE_MAX_LENGTH}
          placeholder="제목을 입력해 주세요"
        />

        <label className={styles["feed-write__field"]}>
          <span className={styles["feed-write__label"]}>내용</span>
          <textarea
            className={styles["feed-write__textarea"]}
            value={contents}
            onChange={(e) => setContents(e.target.value)}
            maxLength={CONTENTS_MAX_LENGTH}
            placeholder="이웃과 나누고 싶은 이야기를 적어 주세요"
            aria-invalid={forbidden.length > 0}
          />
          <span className={styles["feed-write__counter"]}>
            {contents.length}/{CONTENTS_MAX_LENGTH}
          </span>
        </label>

        {forbidden.length > 0 && (
          <p className={styles["feed-write__warning"]} role="alert">
            사용할 수 없는 단어가 포함되어 있어요: {forbidden.join(", ")}
            <br />
            단어를 고친 뒤 등록할 수 있어요.
          </p>
        )}

        <ImagePicker
          existing={existing}
          files={files}
          onRemoveExisting={(image) => {
            setExisting((prev) => prev.filter((item) => item.url !== image.url));
            setDeleteFileUrls((prev) => [...prev, image.url]);
          }}
          onChangeFiles={setFiles}
        />
      </div>

      <Popup
        open={errorMessage !== null}
        title={isEdit ? "글을 수정하지 못했어요" : "글을 올리지 못했어요"}
        onConfirm={() => setErrorMessage(null)}
      >
        {errorMessage}
      </Popup>
    </PageLayout>
  );
};

export default FeedWrite;

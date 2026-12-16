import { useState } from "react";
import SearchBox from "@/components/common/search-box/SearchBox";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { useSearchApartments } from "@/hooks/useSearch";
import { getErrorMessage } from "@/utils/apiError";
import type { PickedApartment } from "./ApartSetting";
import styles from "./ApartSetting.module.scss";

// Figma `단지수정 - 단지검색`, `선택완료`
const ApartPicker = ({ onPick }: { onPick: (apartment: PickedApartment) => void }) => {
  const [input, setInput] = useState("");
  const [keyword, setKeyword] = useState("");
  const { data, error, isError, isFetching, hasNextPage, isFetchingNextPage, fetchNextPage } =
    useSearchApartments(keyword);
  const sentinelRef = useInfiniteScroll<HTMLDivElement>(
    () => fetchNextPage(),
    hasNextPage && !isFetchingNextPage
  );
  const apartments = data?.pages.flatMap((page) => page.apartments) ?? [];

  return (
    <div className={styles["apart-setting__picker"]}>
      <SearchBox
        value={input}
        onChange={setInput}
        onClear={() => setInput("")}
        onSubmit={setKeyword}
        placeholder="단지명이나 지역으로 찾아 주세요"
        autoFocus
      />

      {!keyword ? (
        <p className={styles["apart-setting__hint"]}>살고 있는 단지를 검색해 주세요.</p>
      ) : isError ? (
        <p className={styles["apart-setting__hint"]}>{getErrorMessage(error)}</p>
      ) : apartments.length === 0 ? (
        !isFetching && <p className={styles["apart-setting__hint"]}>‘{keyword}’ 검색 결과가 없어요.</p>
      ) : (
        <ul className={styles["apart-setting__results"]}>
          {apartments.map((apartment) => (
            <li key={apartment.id}>
              <button
                type="button"
                onClick={() =>
                  onPick({ id: apartment.id, name: apartment.name, location: apartment.location })
                }
              >
                <strong>{apartment.name}</strong>
                <span>{apartment.location}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <div ref={sentinelRef} aria-hidden="true" />
    </div>
  );
};

export default ApartPicker;

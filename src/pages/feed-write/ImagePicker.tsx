import { useEffect, useMemo, useRef } from "react";
import { IoCamera, IoClose } from "react-icons/io5";
import styles from "./ImagePicker.module.scss";

export const MAX_FEED_IMAGES = 10;

export interface ExistingImage {
  /** 미리보기 주소 */
  fullUrl: string;
  /** 삭제할 때 서버에 보내는 키 */
  url: string;
}

interface ImagePickerProps {
  existing: ExistingImage[];
  files: File[];
  onRemoveExisting: (image: ExistingImage) => void;
  onChangeFiles: (files: File[]) => void;
}

// 글 작성 사진 첨부 (최대 10장, 가로 스크롤 미리보기)
const ImagePicker = ({ existing, files, onRemoveExisting, onChangeFiles }: ImagePickerProps) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const previews = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  const count = existing.length + files.length;

  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const handleSelect = (selected: FileList | null) => {
    if (!selected) return;
    const room = MAX_FEED_IMAGES - count;
    onChangeFiles([...files, ...Array.from(selected).slice(0, room)]);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className={styles["image-picker"]}>
      <button
        type="button"
        className={styles["image-picker__add"]}
        onClick={() => inputRef.current?.click()}
        disabled={count >= MAX_FEED_IMAGES}
        aria-label="사진 추가"
      >
        <IoCamera aria-hidden="true" />
        <span>
          {count}/{MAX_FEED_IMAGES}
        </span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => handleSelect(e.target.files)}
      />
      {existing.map((image) => (
        <div key={image.url} className={styles["image-picker__item"]}>
          <img src={image.fullUrl} alt="" />
          <button type="button" onClick={() => onRemoveExisting(image)} aria-label="사진 삭제">
            <IoClose />
          </button>
        </div>
      ))}
      {files.map((file, index) => (
        <div key={previews[index]} className={styles["image-picker__item"]}>
          <img src={previews[index]} alt="" />
          <button
            type="button"
            onClick={() => onChangeFiles(files.filter((_, i) => i !== index))}
            aria-label={`${file.name} 삭제`}
          >
            <IoClose />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ImagePicker;

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { IoChevronDown } from "react-icons/io5";
import { useEscapeKey } from "@/hooks/useEscapeKey";
import { cx } from "@/utils/cx";
import styles from "./Dropdown.module.scss";

export interface DropdownOption<T extends string> {
  value: T;
  label: string;
}

interface DropdownProps<T extends string> {
  options: DropdownOption<T>[];
  value: T | null;
  onChange: (value: T) => void;
  placeholder?: string;
  "aria-label"?: string;
}

// Figma `필터 open` (커뮤니티 정렬·필터)
const Dropdown = <T extends string>({
  options,
  value,
  onChange,
  placeholder = "선택",
  "aria-label": ariaLabel,
}: DropdownProps<T>) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const close = useCallback(() => setOpen(false), []);
  useEscapeKey(open, close);

  // 바깥 클릭 시 닫기
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [open]);

  const selected = options.find((option) => option.value === value);

  return (
    <div ref={rootRef} className={styles["dropdown"]}>
      <button
        type="button"
        className={styles["dropdown__trigger"]}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className={cx(!selected && styles["dropdown__placeholder"])}>
          {selected?.label ?? placeholder}
        </span>
        <IoChevronDown
          className={cx(
            styles["dropdown__arrow"],
            open && styles["dropdown__arrow--open"]
          )}
        />
      </button>
      {open && (
        <ul id={listId} role="listbox" className={styles["dropdown__list"]}>
          {options.map((option) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
            >
              <button
                type="button"
                className={cx(
                  styles["dropdown__option"],
                  option.value === value && styles["dropdown__option--selected"]
                )}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Dropdown;

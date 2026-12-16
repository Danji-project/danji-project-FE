import type { KeyboardEvent } from "react";
import { cx } from "@/utils/cx";
import styles from "./Tabs.module.scss";

export interface TabItem<T extends string> {
  value: T;
  label: string;
}

interface TabsProps<T extends string> {
  items: TabItem<T>[];
  value: T;
  onChange: (value: T) => void;
  /** 스크롤 시 Header 아래에 고정 */
  sticky?: boolean;
  "aria-label"?: string;
}

// Figma `Tab2`, `Tab/Default` (48px, 균등 분할)
const Tabs = <T extends string>({
  items,
  value,
  onChange,
  sticky = false,
  "aria-label": ariaLabel,
}: TabsProps<T>) => {
  // 좌우 화살표로 탭 이동
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    const index = items.findIndex((item) => item.value === value);
    const step = e.key === "ArrowRight" ? 1 : -1;
    const next = items[(index + step + items.length) % items.length];
    onChange(next.value);
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cx(styles["tabs"], sticky && styles["tabs--sticky"])}
      onKeyDown={handleKeyDown}
    >
      {items.map((item) => {
        const selected = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className={cx(
              styles["tabs__item"],
              selected && styles["tabs__item--active"]
            )}
            onClick={() => onChange(item.value)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
};

export default Tabs;

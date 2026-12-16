import styles from "./Toggle.module.scss";

interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  /** 화면에 라벨 텍스트가 없으므로 필수 */
  "aria-label": string;
  disabled?: boolean;
}

// Figma `Component 29` (36 × 20 스위치)
const Toggle = ({ checked, onChange, disabled, "aria-label": ariaLabel }: ToggleProps) => {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      className={styles["toggle"]}
      onClick={() => onChange(!checked)}
    >
      <span className={styles["toggle__thumb"]} />
    </button>
  );
};

export default Toggle;

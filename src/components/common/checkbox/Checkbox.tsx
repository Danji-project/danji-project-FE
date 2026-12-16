import type { ReactNode } from "react";
import { IoCheckmark } from "react-icons/io5";
import styles from "./Checkbox.module.scss";

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children?: ReactNode;
  disabled?: boolean;
}

// Figma `아이디저장`
const Checkbox = ({ checked, onChange, children, disabled }: CheckboxProps) => {
  return (
    <label className={styles["checkbox"]}>
      <input
        type="checkbox"
        className={styles["checkbox__input"]}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className={styles["checkbox__box"]} aria-hidden="true">
        <IoCheckmark />
      </span>
      {children && <span className={styles["checkbox__label"]}>{children}</span>}
    </label>
  );
};

export default Checkbox;

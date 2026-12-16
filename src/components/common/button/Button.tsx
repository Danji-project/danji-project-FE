import type { ComponentPropsWithRef } from "react";
import { cx } from "@/utils/cx";
import styles from "./Button.module.scss";

type ButtonSize = "l" | "m";
type ButtonVariant = "primary" | "secondary" | "dark" | "outline";

interface ButtonProps extends ComponentPropsWithRef<"button"> {
  /** l: 52px, m: 40px */
  size?: ButtonSize;
  variant?: ButtonVariant;
  /** 부모 폭 채우기 (기본 true) */
  fullWidth?: boolean;
}

// Figma `로그인 버튼`, `button`
const Button = ({
  size = "l",
  variant = "primary",
  fullWidth = true,
  type = "button",
  className,
  ...rest
}: ButtonProps) => {
  return (
    <button
      type={type}
      className={cx(
        styles["button"],
        styles[`button--${size}`],
        styles[`button--${variant}`],
        fullWidth && styles["button--full"],
        className
      )}
      {...rest}
    />
  );
};

export default Button;

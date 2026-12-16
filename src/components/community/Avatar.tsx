import { IoPersonCircle } from "react-icons/io5";
import { cx } from "@/utils/cx";
import styles from "./Avatar.module.scss";

interface AvatarProps {
  src?: string | null;
  size?: 32 | 40 | 64;
}

// 프로필 사진 (없으면 기본 아이콘)
const Avatar = ({ src, size = 32 }: AvatarProps) => {
  const className = cx(styles["avatar"], styles[`avatar--${size}`]);
  return src ? (
    <img className={className} src={src} alt="" />
  ) : (
    <IoPersonCircle className={cx(className, styles["avatar--empty"])} aria-hidden="true" />
  );
};

export default Avatar;

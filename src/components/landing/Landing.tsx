import { useIsMobile } from "@/hooks/useIsMobile";
import AppRoutes from "@/routes/AppRoutes";
import PreviewDevice from "./PreviewDevice";
import ServiceIntro from "./ServiceIntro";
import styles from "./Landing.module.scss";

const Landing = () => {
  const isMobile = useIsMobile();

  return (
    <div
      className={`${styles["landing"]} ${isMobile ? styles["landing--mobile"] : ""}`}
    >
      <PreviewDevice>
        <AppRoutes />
      </PreviewDevice>
      {!isMobile && <ServiceIntro />}
    </div>
  );
};

export default Landing;

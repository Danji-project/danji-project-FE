import { useOutletContext } from "react-router";
import type { ApartmentInfo } from "@/hooks/useApartment";

export interface ApartDetailContext {
  apartmentId: number;
  apartment: ApartmentInfo;
}

// 단지상세 탭에서 레이아웃이 받아 둔 단지 정보를 쓴다
export const useApartDetail = () => useOutletContext<ApartDetailContext>();

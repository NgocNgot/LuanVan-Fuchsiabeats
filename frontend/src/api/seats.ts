// @/api/seats.ts
import { Seat } from "@/types/Seat";
import { apiFetch } from "../../utils/api";

export const fetchSeatsByZoneId = async (zoneId: string): Promise<Seat[]> => {
  try {
    const json = await apiFetch<{ data: Seat[] }>(`/api/seats/zone/${zoneId}`, {
      cache: "no-store",
    });
    return json.data || [];
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy danh sách ghế:",
      error.response?.data || error.message
    );
    throw error;
  }
};

// @/api/zones.ts
import { Zone } from "@/types/Zone";
import { apiFetch } from "../../utils/api"; // Giả định đường dẫn utils

export const fetchZonesByStageId = async (stageId: string): Promise<Zone[]> => {
  try {
    const json = await apiFetch<{ data: Zone[] }>(
      `/api/zones/stage/${stageId}`,
      {
        cache: "no-store",
      }
    );
    return json.data || [];
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy danh sách zone:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const fetchZonesByIds = async (ids: string[]): Promise<Zone[]> => {
  if (!ids || ids.length === 0) return [];
  const json = await apiFetch<{ data: Zone[] }>(
    `/api/zones/ids?ids=${ids.join(",")}`,
    { cache: "no-store" }
  );
  return json.data || [];
};

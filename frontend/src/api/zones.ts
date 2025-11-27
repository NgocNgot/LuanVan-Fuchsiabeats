import { Zone } from "@/types/Zone";
import { apiFetch } from "../../utils/api";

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

export const fetchAllZones = async (): Promise<Zone[]> => {
  try {
    const json = await apiFetch<{ data: Zone[] }>("/api/zones", {
      cache: "no-store",
    });
    return json.data || [];
  } catch (error: any) {
    console.error("Lỗi khi lấy danh sách khu vực:", error.message);
    throw error;
  }
};

export const createZone = async (
  data: Partial<Zone> & { eventId?: string },
  token?: string
) => {
  return apiFetch<{ data: Zone }>("/api/zones", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};

export const updateZone = async (
  id: string,
  data: Partial<Zone> & { eventId?: string },
  token?: string
) => {
  return apiFetch<{ data: Zone }>(`/api/zones/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};

export const deleteZone = async (id: string, token?: string) => {
  return apiFetch(`/api/zones/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
};

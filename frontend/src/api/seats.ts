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
export const fetchSeatsByStageId = async (stageId: string): Promise<Seat[]> => {
  try {
    const json = await apiFetch<{ data: Seat[] }>(
      `/api/seats/stage/${stageId}`,
      {
        cache: "no-store",
      }
    );
    return json.data || [];
  } catch (error: any) {
    console.error("Lỗi lấy danh sách ghế:", error);
    throw error;
  }
};
export const createSeatsBulk = async (data: any, token?: string) => {
  return apiFetch("/api/seats/bulk", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};
// export const createSeatsBulk = async (data: any, token?: string) => {
//   return apiFetch("/api/seats/bulk", {
//     method: "POST",
//     headers: {
//       "Content-Type": "application/json",
//       Authorization: `Bearer ${token}`,
//     },
//     body: JSON.stringify(data),
//   });
// };

export const updateSeat = async (id: string, data: any, token?: string) => {
  return apiFetch<{ data: Seat }>(`/api/seats/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};

export const deleteSeat = async (id: string, token?: string) => {
  return apiFetch(`/api/seats/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
};

// @/api/stages.ts
import { Stage } from "@/types/Stage";
import { Zone } from "@/types/Zone";
import { Seat } from "@/types/Seat";
import { apiFetch } from "../../utils/api";

// Định nghĩa cấu trúc data trả về từ API
interface StageApiResponse {
  stage: Stage;
  zones: Zone[];
  seats: Seat[];
}

export const getStageById = async (id: string): Promise<Stage> => {
  try {
    const json = await apiFetch<{ data: StageApiResponse }>(
      `/api/stages/${id}`,
      {
        cache: "no-store",
      }
    );

    if (json.data && json.data.stage) {
      return json.data.stage;
    } else {
      throw new Error("Không tìm thấy 'stage' trong API response");
    }
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy chi tiết sân khấu:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const fetchStages = async (): Promise<Stage[]> => {
  try {
    const json = await apiFetch<{ data: Stage[] }>("/api/stages", {
      cache: "no-store",
    });
    return json.data || [];
  } catch (error: any) {
    console.error("Lỗi khi lấy danh sách sân khấu:", error.message);
    throw error;
  }
};

export const createStage = async (data: Partial<Stage>, token?: string) => {
  return apiFetch<{ data: Stage }>("/api/stages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};

export const updateStage = async (
  id: string,
  data: Partial<Stage>,
  token?: string
) => {
  return apiFetch<{ data: Stage }>(`/api/stages/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(data),
  });
};

export const deleteStage = async (id: string, token?: string) => {
  return apiFetch(`/api/stages/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
};

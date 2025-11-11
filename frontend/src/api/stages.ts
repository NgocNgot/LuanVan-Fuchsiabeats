// @/api/stages.ts
import { Stage } from "@/types/Stage";
import { Zone } from "@/types/Zone"; // Giả định bạn có type này
import { Seat } from "@/types/Seat"; // Giả định bạn có type này
import { apiFetch } from "../../utils/api";

// Định nghĩa cấu trúc data trả về từ API
interface StageApiResponse {
  stage: Stage;
  zones: Zone[];
  seats: Seat[];
}

/**
 * Lấy thông tin Stage bằng ID
 */
export const getStageById = async (id: string): Promise<Stage> => {
  try {
    // 1. Sửa kiểu generic: Kiểu trả về là { data: StageApiResponse }
    const json = await apiFetch<{ data: StageApiResponse }>(
      `/api/stages/${id}`,
      {
        cache: "no-store",
      }
    );

    // 2. Sửa logic trả về: Trả về json.data.stage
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

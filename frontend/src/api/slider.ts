// import { Slider } from "../types/Slider";

// export async function fetchSliders(): Promise<Slider[]> {
//   const res = await fetch("http://localhost:8000/api/sliders", {
//     cache: "no-store",
//   });

//   if (!res.ok) {
//     throw new Error("Failed to fetch sliders");
//   }

//   const json = await res.json();
//   return json.data.map((item: any, index: number) => ({
//     id: index,
//     title: item.title,
//     slug: item.slug,
//     description: item.description,
//     image: item.image,
//   }));
// }

// @/api/sliders.ts

import { Slider } from "../types/Slider"; // Đảm bảo bạn đã có file /types/Slider.ts
import { apiFetch, apiMutate } from "../../utils/api";

/**
 * Lấy tất cả slider
 */
export async function fetchSliders(): Promise<Slider[]> {
  const json = await apiFetch<{ data: any[] }>("/api/sliders", {
    cache: "no-store",
  });

  // Ánh xạ _id từ MongoDB (nếu có) sang id
  return json.data.map((item: any) => ({
    id: item.id, // Giả sử backend trả về _id
    title: item.title,
    slug: item.slug,
    description: item.description || "",
    image: item.image || "",
  }));
}

/**
 * Tạo slider mới (yêu cầu token)
 */
export const createSlider = async (
  sliderData: Partial<Slider>,
  token: string
): Promise<Slider> => {
  const res = await apiMutate<{ data: any }>(
    `/api/sliders`,
    "POST",
    token,
    sliderData
  );
  // Ánh xạ _id từ phản hồi
  return { ...res.data, id: res.data._id };
};

/**
 * Cập nhật slider (yêu cầu token)
 */
export const updateSlider = async (
  id: string,
  sliderData: Partial<Slider>,
  token: string
): Promise<Slider> => {
  const res = await apiMutate<{ data: any }>(
    `/api/sliders/${id}`,
    "PUT",
    token,
    sliderData
  );
  // Ánh xạ _id từ phản hồi
  return { ...res.data, id: res.data._id };
};

/**
 * Xóa slider (yêu cầu token)
 */
export const deleteSlider = async (
  id: string,
  token: string
): Promise<{ success: boolean; message: string }> => {
  return await apiMutate(`/api/sliders/${id}`, "DELETE", token);
};

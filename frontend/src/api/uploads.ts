import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/api`;
export async function uploadImages(files: File[]): Promise<string[]> {
  const formData = new FormData();

  for (const file of files) {
    formData.append("images", file);
  }

  try {
    // Gọi API backend để upload ảnh
    const res = await fetch(`${API_URL}/upload`, {
      method: "POST",
      body: formData,
    });

    if (!res.ok) {
      console.warn(`[uploadImages Warning] Upload thất bại: ${res.status}`);
      return [];
    }

    const data = await res.json();
    return data.urls || [];
  } catch (error) {
    console.warn("[uploadImages Warning]", error);
    return [];
  }
}

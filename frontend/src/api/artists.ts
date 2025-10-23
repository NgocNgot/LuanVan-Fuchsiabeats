// api/artists.ts

import { Artist } from "../types/Artist";
import { apiFetch, apiMutate } from "../../utils/api";

/**
 * Lấy tất cả nghệ sĩ
 */
export async function fetchArtists(): Promise<Artist[]> {
  const json = await apiFetch<{ data: any[] }>("/api/artists", {
    cache: "no-store",
  });

  return json.data.map((item: any) => ({
    id: item._id, // Map _id to id
    name: item.name,
    slug: item.slug,
    image: item.image || "",
  }));
}

/**
 * Lấy một nghệ sĩ bằng ID
 */
export async function getArtistById(id: string): Promise<Artist> {
  const json = await apiFetch<{ data: any }>(`/api/artists/${id}`, {
    cache: "no-store",
  });
  const item = json.data;

  return {
    id: item._id, // Map _id to id
    name: item.name,
    slug: item.slug,
    image: item.image || "",
  };
}

/**
 * Tạo nghệ sĩ mới (yêu cầu token)
 */
export const createArtist = async (
  artistData: Partial<Artist>,
  token: string
): Promise<Artist> => {
  const res = await apiMutate<{ data: any }>(
    `/api/artists`,
    "POST",
    token,
    artistData
  );
  // Map _id from response if needed
  return { ...res.data, id: res.data._id };
};

/**
 * Cập nhật nghệ sĩ (yêu cầu token)
 */
export const updateArtist = async (
  id: string,
  artistData: Partial<Artist>,
  token: string
): Promise<Artist> => {
  const res = await apiMutate<{ data: any }>(
    `/api/artists/${id}`,
    "PUT",
    token,
    artistData
  );
  // Map _id from response if needed
  return { ...res.data, id: res.data._id };
};

/**
 * Xóa nghệ sĩ (yêu cầu token)
 */
export const deleteArtist = async (
  id: string,
  token: string
): Promise<{ success: boolean; message: string }> => {
  return await apiMutate(`/api/artists/${id}`, "DELETE", token);
};

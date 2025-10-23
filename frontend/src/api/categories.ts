import { Category } from "../types/Category";
import { apiFetch, apiMutate } from "../../utils/api";

export async function fetchCategories(): Promise<Category[]> {
  const json = await apiFetch<{ data: any[] }>("/api/categories", {
    cache: "no-store",
  });

  return json.data.map((item: any) => ({
    id: item._id,
    name: item.name,
  }));
}

export async function getCategoryById(id: string): Promise<Category> {
  const json = await apiFetch<{ data: any }>(`/api/categories/${id}`, {
    cache: "no-store",
  });
  const item = json.data;

  return {
    id: item._id,
    name: item.name,
  };
}

export const createCategory = async (
  categoryData: Partial<Category>,
  token: string
): Promise<Category> => {
  const res = await apiMutate<{ data: any }>(
    `/api/categories`,
    "POST",
    token,
    categoryData
  );
  return res.data;
};

export const updateCategory = async (
  id: string,
  categoryData: Partial<Category>,
  token: string
): Promise<Category> => {
  const res = await apiMutate<{ data: any }>(
    `/api/categories/${id}`,
    "PUT",
    token,
    categoryData
  );
  return res.data;
};

export const deleteCategory = async (
  id: string,
  token: string
): Promise<{ success: boolean; message: string }> => {
  return await apiMutate(`/api/categories/${id}`, "DELETE", token);
};

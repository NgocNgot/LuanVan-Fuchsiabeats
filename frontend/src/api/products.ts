import { Product } from "../types/Product";
import { Artist } from "../types/Artist";
import { Category } from "../types/Category";
import { apiFetch, apiMutate } from "../../utils/api";
import { fetchArtists } from "./artists";
import { fetchCategories } from "./categories";

// Định nghĩa interface cho tham số lọc
export interface ProductFilters {
  categoryName?: string | null;
  format?: string | null;
  artistSlug?: string | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  releaseDateFrom?: string | null;
  releaseDateTo?: string | null;
  published?: boolean | null;
}

export async function fetchProducts(
  filters: ProductFilters = {}
): Promise<Product[]> {
  const {
    categoryName,
    format,
    artistSlug,
    minPrice,
    maxPrice,
    releaseDateFrom,
    releaseDateTo,
    published,
  } = filters;

  // Xây dựng query string
  const urlSearchParams = new URLSearchParams();
  if (categoryName) urlSearchParams.append("categoryName", categoryName);
  if (format) urlSearchParams.append("format", format);
  if (artistSlug) urlSearchParams.append("artistSlug", artistSlug);
  if (minPrice != null) urlSearchParams.append("minPrice", minPrice.toString());
  if (maxPrice != null) urlSearchParams.append("maxPrice", maxPrice.toString());
  if (releaseDateFrom)
    urlSearchParams.append("releaseDateFrom", releaseDateFrom);
  if (releaseDateTo) urlSearchParams.append("releaseDateTo", releaseDateTo);
  if (published != null) {
    urlSearchParams.append("published", published.toString());
  }

  const endpoint = urlSearchParams.toString()
    ? `/api/products/filter?${urlSearchParams.toString()}`
    : "/api/products";
  const json = await apiFetch<{ data: any[] }>(endpoint, {
    cache: "no-store",
  });

  const items = json.data;

  const [artists, categories] = await Promise.all([
    fetchArtists(),
    fetchCategories(),
  ]);

  return items.map((item) => {
    const artist =
      typeof item.artist === "string"
        ? artists.find((a) => a.id === item.artist) || null
        : item.artist;

    const category =
      typeof item.category === "string"
        ? categories.find((c) => c.id === item.category) || null
        : item.category;

    return {
      id: item._id,
      name: item.name,
      slug: item.slug,
      description: item.description,
      images: item.images.map((img: string) => ({ url: img })),
      price: item.price,
      stock: item.stock,
      releaseDate: item.releaseDate,
      detail: item.detail,
      status: item.status,
      published: item.published,
      artist,
      category,
    };
  });
}

export async function getProductById(id: string): Promise<Product> {
  const json = await apiFetch<{ data: any }>(`/api/products/${id}`, {
    cache: "no-store",
  });
  const item = json.data;

  const [artists, categories] = await Promise.all([
    fetchArtists(),
    fetchCategories(),
  ]);

  const artist =
    typeof item.artist === "string"
      ? artists.find((a) => a.id === item.artist) || null
      : item.artist;

  const category =
    typeof item.category === "string"
      ? categories.find((c) => c.id === item.category) || null
      : item.category;

  return {
    id: item._id,
    name: item.name,
    slug: item.slug,
    description: item.description,
    images: item.images.map((img: string) => ({ url: img })),
    price: item.price,
    stock: item.stock,
    releaseDate: item.releaseDate,
    detail: item.detail,
    status: item.status,
    published: item.published,
    artist,
    category,
  };
}

export async function getProductBySlug(slug: string): Promise<Product> {
  const json = await apiFetch<{ data: any }>(`/api/products/slug/${slug}`, {
    cache: "no-store",
  });
  const item = json.data;

  const [artists, categories] = await Promise.all([
    fetchArtists(),
    fetchCategories(),
  ]);

  const artist =
    typeof item.artist === "string"
      ? artists.find((a) => a.id === item.artist) || null
      : item.artist;

  const category =
    typeof item.category === "string"
      ? categories.find((c) => c.id === item.category) || null
      : item.category;

  return {
    id: item._id,
    name: item.name,
    slug: item.slug,
    description: item.description,
    images: item.images.map((img: string) => ({ url: img })),
    price: item.price,
    stock: item.stock,
    releaseDate: item.releaseDate,
    detail: item.detail,
    status: item.status,
    published: item.published,
    artist,
    category,
  };
}

export async function searchProducts(
  query: string,
  published: boolean | null = null
): Promise<Product[]> {
  if (!query) return [];

  const urlSearchParams = new URLSearchParams();
  urlSearchParams.append("q", query);
  if (published != null) {
    urlSearchParams.append("published", published.toString());
  }

  const json = await apiFetch<{ data: any[] }>(
    `/api/products/search?${urlSearchParams.toString()}`,
    { cache: "no-store" }
  );

  const items = json.data;

  // Lấy thêm artists và categories để ánh xạ đầy đủ
  const [artists, categories] = await Promise.all([
    fetchArtists(),
    fetchCategories(),
  ]);

  return items.map((item) => {
    const artist =
      typeof item.artist === "string"
        ? artists.find((a) => a.id === item.artist) || null
        : item.artist;

    const category =
      typeof item.category === "string"
        ? categories.find((c) => c.id === item.category) || null
        : item.category;

    return {
      id: item._id,
      name: item.name,
      slug: item.slug,
      description: item.description,
      images: item.images?.map((img: string) => ({ url: img })) || [],
      price: item.price,
      stock: item.stock,
      releaseDate: item.releaseDate,
      detail: item.detail,
      status: item.status,
      published: item.published,
      artist,
      category,
    };
  });
}

export async function getRelatedProducts(
  productId: string
): Promise<Product[]> {
  const json = await apiFetch<{ data: any[] }>(
    `/api/products/${productId}/related`,
    {
      cache: "no-store",
    }
  );
  const items = json.data;

  const [artists, categories] = await Promise.all([
    fetchArtists(),
    fetchCategories(),
  ]);

  return items.map((item) => {
    const artist =
      typeof item.artist === "string"
        ? artists.find((a) => a.id === item.artist) || null
        : item.artist;

    const category =
      typeof item.category === "string"
        ? categories.find((c) => c.id === item.category) || null
        : item.category;

    return {
      id: item._id,
      name: item.name,
      slug: item.slug,
      description: item.description,
      images: item.images.map((img: string) => ({ url: img })),
      price: item.price,
      stock: item.stock,
      releaseDate: item.releaseDate,
      detail: item.detail,
      status: item.status,
      published: item.published,
      artist,
      category,
    };
  });
}

export const createProduct = async (
  productData: Partial<Product>,
  token: string
): Promise<Product> => {
  const res = await apiMutate<{ data: any }>(
    `/api/products`,
    "POST",
    token,
    productData
  );
  return res.data;
};

export const updateProduct = async (
  id: string,
  productData: Partial<Product>,
  token: string
): Promise<Product> => {
  const res = await apiMutate<{ data: any }>(
    `/api/products/${id}`,
    "PUT",
    token,
    productData
  );
  return res.data;
};

export const deleteProduct = async (
  id: string,
  token: string
): Promise<{ success: boolean; message: string }> => {
  return await apiMutate(`/api/products/${id}`, "DELETE", token);
};

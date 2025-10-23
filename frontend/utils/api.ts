// utils/api.ts
export async function apiFetch<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  const res = await fetch(`${baseUrl}${endpoint}`, options);

  if (!res.ok) {
    throw new Error(`Failed to fetch ${endpoint}: ${res.status}`);
  }

  return res.json();
}

export async function apiMutate<T>(
  endpoint: string,
  method: "POST" | "PUT" | "DELETE",
  token: string,
  body?: unknown // Dữ liệu gửi đi (ví dụ: productData)
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };

  const options: RequestInit = {
    method,
    headers,
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  const res = await fetch(`${baseUrl}${endpoint}`, options);

  // Xử lý lỗi chi tiết hơn
  if (!res.ok) {
    let errorMessage = `Failed to ${method} ${endpoint}: ${res.status}`;
    try {
      const errorData = await res.json();
      if (errorData && errorData.message) {
        errorMessage = errorData.message;
      }
    } catch {}
    console.warn(`[apiMutate Warning] ${errorMessage}`);
    return Promise.reject({ message: errorMessage });
  }
  if (res.status === 204) {
    return {} as T;
  }

  return res.json();
}

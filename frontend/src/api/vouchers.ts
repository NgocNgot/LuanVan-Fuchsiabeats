import axios from "axios";
import { Voucher, ApplyVoucherResponse } from "@/types/Voucher";
import { apiFetch, apiMutate } from "../../utils/api";

const API_URL = "http://localhost:8000/api/vouchers";

export const applyVoucherAPI = async (
  voucherCode: string,
  orderAmount: number
): Promise<ApplyVoucherResponse> => {
  try {
    const response = await axios.post(`${API_URL}/apply`, {
      voucherCode,
      orderAmount,
    });
    return response.data.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message || "Áp dụng voucher thất bại."
    );
  }
};

export async function fetchVouchers(): Promise<Voucher[]> {
  const json = await apiFetch<{ data: any[] }>("/api/vouchers", {
    cache: "no-store",
  });

  // Map backend fields (_id, etc.) to frontend type
  return json.data.map((item: any) => ({
    id: item._id,
    description: item.description,
    discountType: item.discountType,
    discountValue: item.discountValue,
    maxDiscountAmount: item.maxDiscountAmount,
    minOrderAmount: item.minOrderAmount,
    startDate: new Date(item.startDate), // Convert string to Date
    endDate: new Date(item.endDate), // Convert string to Date
    isActive: item.isActive,
    usageLimit: item.usageLimit,
    usedCount: item.usedCount,
    voucherCode: item.voucherCode,
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
  }));
}

/**
 * Lấy voucher bằng ID
 */
export async function getVoucherById(id: string): Promise<Voucher> {
  const json = await apiFetch<{ data: any }>(`/api/vouchers/${id}`, {
    cache: "no-store",
  });
  const item = json.data;

  return {
    id: item._id,
    description: item.description,
    discountType: item.discountType,
    discountValue: item.discountValue,
    maxDiscountAmount: item.maxDiscountAmount,
    minOrderAmount: item.minOrderAmount,
    startDate: new Date(item.startDate),
    endDate: new Date(item.endDate),
    isActive: item.isActive,
    usageLimit: item.usageLimit,
    usedCount: item.usedCount,
    voucherCode: item.voucherCode,
    createdAt: new Date(item.createdAt),
    updatedAt: new Date(item.updatedAt),
  };
}

/**
 * Tạo voucher mới (yêu cầu token)
 */
export const createVoucher = async (
  voucherData: Partial<Voucher>,
  token: string
): Promise<Voucher> => {
  const res = await apiMutate<{ data: any }>(
    `/api/vouchers`,
    "POST",
    token,
    voucherData
  );
  // Map _id from response
  return {
    ...res.data,
    id: res.data._id,
    startDate: new Date(res.data.startDate),
    endDate: new Date(res.data.endDate),
  };
};

/**
 * Cập nhật voucher (yêu cầu token)
 */
export const updateVoucher = async (
  id: string,
  voucherData: Partial<Voucher>,
  token: string
): Promise<Voucher> => {
  const res = await apiMutate<{ data: any }>(
    `/api/vouchers/${id}`,
    "PUT",
    token,
    voucherData
  );
  // Map _id from response
  return {
    ...res.data,
    id: res.data._id,
    startDate: new Date(res.data.startDate),
    endDate: new Date(res.data.endDate),
  };
};

/**
 * Xóa voucher (yêu cầu token)
 */
export const deleteVoucher = async (
  id: string,
  token: string
): Promise<{ success: boolean; message: string }> => {
  return await apiMutate(`/api/vouchers/${id}`, "DELETE", token);
};

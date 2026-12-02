import axios from "axios";
import { Address, AddressPayload } from "../types/Address";

import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/api/addresses`;

// Hàm helper để tạo header chứa token
const createAuthHeaders = (token: string) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

export const getAddresses = async (token: string): Promise<Address[]> => {
  try {
    const res = await axios.get(API_URL, createAuthHeaders(token));
    return res.data.data; // Backend trả về { success: true, data: [...] }
  } catch (error: any) {
    console.error(
      "❌ Lỗi khi lấy danh sách địa chỉ:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getAddressesByCustomerId = async (
  customerId: string,
  token: string
): Promise<Address[]> => {
  try {
    const res = await axios.get(
      `${API_URL}/${customerId}`,
      createAuthHeaders(token)
    );
    return res.data.data;
  } catch (error: any) {
    console.error(
      `❌ Lỗi khi lấy danh sách địa chỉ cho customer ${customerId}:`,
      error.response?.data || error.message
    );
    throw error;
  }
};

export const createAddress = async (
  data: AddressPayload,
  token: string
): Promise<Address> => {
  try {
    const res = await axios.post(API_URL, data, createAuthHeaders(token));
    return res.data.data;
  } catch (error: any) {
    console.error(
      "❌ Lỗi khi tạo địa chỉ mới:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateAddress = async (
  id: string,
  data: Partial<AddressPayload>,
  token: string
): Promise<Address> => {
  try {
    const res = await axios.put(
      `${API_URL}/${id}`,
      data,
      createAuthHeaders(token)
    );
    return res.data.data;
  } catch (error: any) {
    console.error(
      `❌ Lỗi khi cập nhật địa chỉ ${id}:`,
      error.response?.data || error.message
    );
    throw error;
  }
};

/**
 * Xóa một địa chỉ
 * @param id - ID của địa chỉ cần xóa
 * @param token - JWT token của người dùng
 */
export const deleteAddress = async (
  id: string,
  token: string
): Promise<{ success: boolean; message: string }> => {
  try {
    const res = await axios.delete(
      `${API_URL}/${id}`,
      createAuthHeaders(token)
    );
    return res.data;
  } catch (error: any) {
    console.error(
      `❌ Lỗi khi xóa địa chỉ ${id}:`,
      error.response?.data || error.message
    );
    throw error;
  }
};

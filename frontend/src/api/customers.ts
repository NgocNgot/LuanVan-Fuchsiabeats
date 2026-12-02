import axios from "axios";
import { Customer } from "@/types/Customer";
import { User } from "@/types/User";
import { apiFetch, apiMutate } from "../../utils/api";

import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/api/customers`;

export const getCustomerByUserId = async (userId: string, token: string) => {
  try {
    const res = await axios.get(`${API_URL}/user/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data.data;
  } catch (error: any) {
    console.log(
      "❌ Lỗi khi lấy customer theo userId:",
      error.response?.data || error.message
    );
    return null;
  }
};

export const getCustomerIdFromToken = async (
  token: string
): Promise<string | null> => {
  try {
    const userRes = await axios.get(`${API_BASE_URL}/api/users/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const user = userRes.data.user;
    if (!user || !user.id) return null;
    const customer = await getCustomerByUserId(user.id, token);
    if (!customer || !customer._id) {
      console.log("User chưa có hồ sơ khách hàng, bỏ qua bước lấy Cart.");
      return null;
    }

    return customer._id;
  } catch (error) {
    console.log("❌ Lỗi khi lấy customerId từ token:", error);
    return null;
  }
};

export const getAllCustomers = async (token: string): Promise<Customer[]> => {
  try {
    const res = await apiFetch<{ data: any[] }>("/api/customers", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });

    if (!res.data) {
      throw new Error("No data returned from API");
    }

    return res.data.map((item: any) => ({
      id: item._id,
      user: item.user,
      shippingAddresses: item.shippingAddresses || [],
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    }));
  } catch (error: any) {
    console.error(
      "❌ Lỗi khi lấy tất cả customers:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateCustomerStatus = async (
  userId: string,
  isActive: boolean,
  token: string
): Promise<{ message: string; data: { id: string; isActive: boolean } }> => {
  const res = await apiMutate(`/api/users/${userId}/status`, "PUT", token, {
    isActive,
  });
  return res;
};

export const markNotificationsAsReadAPI = async (
  customerId: string,
  token: string
): Promise<void> => {
  try {
    await axios.put(
      `${API_URL}/${customerId}/notifications/read-all`,
      {},
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
  } catch (error: any) {
    console.error(
      "❌ Lỗi khi đánh dấu đã đọc thông báo:",
      error.response?.data || error.message
    );
  }
};

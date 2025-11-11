import axios from "axios";
import { Customer } from "@/types/Customer";
import { User } from "@/types/User";
import { apiFetch, apiMutate } from "../../utils/api";

const API_URL = "http://localhost:8000/api/customers";

export const getCustomerByUserId = async (userId: string, token: string) => {
  try {
    const res = await axios.get(`${API_URL}/user/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data.data;
  } catch (error: any) {
    console.error(
      "❌ Lỗi khi lấy customer theo userId:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getCustomerIdFromToken = async (
  token: string
): Promise<string> => {
  try {
    const userRes = await axios.get("http://localhost:8000/api/users/me", {
      headers: { Authorization: `Bearer ${token}` },
    });
    const user = userRes.data.user;
    if (!user || !user.id) throw new Error("Không tìm thấy user từ token");
    const customer = await getCustomerByUserId(user.id, token);
    if (!customer || !customer._id)
      throw new Error("Không tìm thấy thông tin khách hàng tương ứng với user");

    return customer._id;
  } catch (error) {
    console.error("❌ Lỗi khi lấy customerId từ token:", error);
    throw error;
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

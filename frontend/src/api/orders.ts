import axios from "axios";
import Cookies from "js-cookie";
import { Order } from "@/types/Order";
import { apiFetch, apiMutate } from "../../utils/api";

import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/api/orders`;

interface OrderItemPayload {
  id: string;
  quantity: number;
  price: number;
}

interface CreateOrderPayload {
  customerId: string;
  items: OrderItemPayload[];
  shippingAddressId: string;
  paymentIntentId: string;
  voucherId?: string;
  discountAmount?: number;
}

export const createOrderAPI = async (
  payload: CreateOrderPayload
): Promise<Order> => {
  const token = Cookies.get("token");
  if (!token) {
    throw new Error("Authentication token not found.");
  }
  try {
    const response = await axios.post(`${API_URL}/`, payload, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi tạo đơn hàng:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getOrdersByCustomerAPI = async (
  customerId: string
): Promise<Order[]> => {
  const token = Cookies.get("token");
  if (!token) {
    throw new Error("Authentication token not found.");
  }
  try {
    const response = await axios.get(`${API_URL}/customer/${customerId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy danh sách đơn hàng:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getOrderByIdAPI = async (orderId: string): Promise<Order> => {
  const token = Cookies.get("token");
  if (!token) {
    throw new Error("Authentication token not found.");
  }
  try {
    const response = await axios.get(`${API_URL}/${orderId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy chi tiết đơn hàng:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getAllOrdersAPI = async (token: string): Promise<Order[]> => {
  try {
    const res = await apiFetch<{ data: Order[] }>(`/api/orders/all`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    return res.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy tất cả đơn hàng (admin):",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateOrderStatusAPI = async (
  orderId: string,
  status: string,
  token: string
): Promise<Order> => {
  try {
    const res = await apiMutate<Order>(
      `/api/orders/${orderId}/status`,
      "PUT",
      token,
      { status }
    );
    return res.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi cập nhật trạng thái đơn hàng:",
      error.response?.data || error.message
    );
    throw error;
  }
};

import axios from "axios";
import Cookies from "js-cookie";
import { Order } from "@/types/Order";

const API_URL = "http://localhost:8000/api/orders";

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

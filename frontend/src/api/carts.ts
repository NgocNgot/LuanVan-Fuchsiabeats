import axios from "axios";
import { Cart } from "@/types/Cart";

import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/api/carts`;

export const addToCartAPI = async (
  customerId: string,
  productId: string,
  quantity: number,
  token: string
): Promise<Cart> => {
  try {
    const res = await axios.post(
      `${API_URL}/add`,
      {
        customerId,
        productId,
        quantity,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi thêm vào giỏ hàng:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getCartByCustomer = async (customerId: string, token: string) => {
  try {
    const res = await axios.get(`${API_URL}/${customerId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return res.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy giỏ hàng:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const syncLocalCart = async (
  customerId: string,
  items: { productId: string; quantity: number }[],
  token: string
): Promise<Cart> => {
  try {
    const res = await axios.post(
      `${API_URL}/sync`,
      {
        customerId,
        items,
      },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return res.data.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi đồng bộ giỏ hàng:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateCartItemAPI = async (
  customerId: string,
  productId: string,
  quantity: number,
  token: string
): Promise<Cart> => {
  try {
    const res = await axios.post(
      `${API_URL}/update`,
      { customerId, productId, quantity },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi cập nhật số lượng:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const removeCartItemAPI = async (
  customerId: string,
  productId: string,
  token: string
): Promise<Cart> => {
  try {
    const res = await axios.post(
      `${API_URL}/remove`,
      { customerId, productId },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi xóa sản phẩm:",
      error.response?.data || error.message
    );
    throw error;
  }
};

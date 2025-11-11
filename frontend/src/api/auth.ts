// api/auth.ts
import axios from "axios";

import { RegisterPayload, User, Role } from "../types/User";

import { getCustomerIdFromToken } from "./customers";
import { syncLocalCart } from "./carts";

const API_URL = "http://localhost:8000/api/users";

export const register = async (
  data: RegisterPayload
): Promise<{ message: string; userId: string }> => {
  const res = await axios.post(`${API_URL}/register`, data);
  return res.data;
};
export const getCurrentUser = async (token: string) => {
  const res = await axios.get(`${API_URL}/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const getMe = async (token: string) => {
  const res = await axios.get(`${API_URL}/me`, {
    headers: { Authorization: `Bearer ${token}` },
    withCredentials: true,
  });
  return res.data;
};

export const login = async (data: any) => {
  try {
    const res = await axios.post(`${API_URL}/login`, data);
    const { token } = res.data;

    if (token) {
      // Logic đồng bộ giỏ hàng sau khi đăng nhập thành công
      const localCartString = localStorage.getItem("cart");
      const localCart = localCartString ? JSON.parse(localCartString) : [];

      if (localCart.length > 0) {
        console.log("Phát hiện giỏ hàng local, bắt đầu đồng bộ...");
        try {
          const customerId = await getCustomerIdFromToken(token);
          // Gửi giỏ hàng local lên server
          await syncLocalCart(customerId, localCart, token);
          localStorage.removeItem("cart");
        } catch (syncError) {
          console.error(
            "Lỗi trong quá trình đồng bộ giỏ hàng, giỏ hàng local sẽ được giữ lại:",
            syncError
          );
        }
      }
    }

    return res.data;
  } catch (error) {
    console.error("Lỗi đăng nhập:", error);
    throw error;
  }
};

// login Google (redirect flow)
export const loginWithGoogle = () => {
  window.location.href = `${API_URL}/google`; // chuyển hướng đến backend
};
export const googleLoginWithToken = async (tokenId: string) => {
  const res = await axios.post(`${API_URL}/google-login`, { tokenId });
  return res.data;
};

export const updateUserProfile = async (token: string, data: any) => {
  const res = await axios.put(`${API_URL}/me`, data, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const getAllStaff = async (token: string): Promise<User[]> => {
  const res = await axios.get(`${API_URL}/staff`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data.data;
};

import axios from "axios";
import Cookies from "js-cookie";

import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/api/payments`;

interface CartItemForPayment {
  id: string;
  quantity: number;
}

export const createPaymentIntentAPI = async (items: CartItemForPayment[]) => {
  const token = Cookies.get("token");
  if (!token) {
    throw new Error("Authentication token not found.");
  }

  try {
    const response = await axios.post(
      `${API_URL}/create-payment-intent`,
      { items },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi tạo Payment Intent:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const createBookingPaymentIntentAPI = async (seatIds: string[]) => {
  const token = Cookies.get("token");
  if (!token) {
    throw new Error("Authentication token not found.");
  }

  try {
    const response = await axios.post(
      `${API_URL}/booking-intent`, // Endpoint đã định nghĩa ở backend
      { seatIds },
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    return response.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi tạo Payment Intent (Booking):",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

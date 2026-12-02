import axios from "axios";
import Cookies from "js-cookie";
import { Booking } from "@/types/Booking";
import { apiFetch, apiMutate } from "../../utils/api";

import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/api/bookings`;

interface CreateBookingPayload {
  customerId: string;
  eventId: string;
  seatIds: string[];
  paymentIntentId: string;
}

export const createBookingAPI = async (
  payload: CreateBookingPayload
): Promise<Booking> => {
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
      "Lỗi khi tạo Booking:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

export const getBookingByIdAPI = async (id: string): Promise<Booking> => {
  const token = Cookies.get("token");
  if (!token) {
    throw new Error("Authentication token not found.");
  }
  try {
    const response = await axios.get(`${API_URL}/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy Booking:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

export const getBookingsByCustomerAPI = async (
  customerId: string
): Promise<Booking[]> => {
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
      "Lỗi khi lấy Bookings của Customer:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

export const getAllBookingsAPI = async (token: string): Promise<Booking[]> => {
  try {
    const res = await apiFetch<{ data: Booking[] }>(`/api/bookings/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    return res.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy tất cả đơn đặt vé:",
      error.response?.data || error.message
    );
    throw error;
  }
};

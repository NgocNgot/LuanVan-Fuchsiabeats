import axios from "axios";
import Cookies from "js-cookie";
import { Ticket } from "@/types/Ticket";
import { apiFetch } from "../../utils/api";

import { API_BASE_URL } from "./config";

const API_URL = `${API_BASE_URL}/api/tickets`;

const getAuthHeaders = () => {
  const token = Cookies.get("token");
  if (!token) {
    throw new Error("Authentication token not found.");
  }
  return { Authorization: `Bearer ${token}` };
};
export const getAllTicketsAPI = async (token: string): Promise<Ticket[]> => {
  try {
    const res = await apiFetch<{ data: Ticket[] }>(`/api/tickets/`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
    return res.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy tất cả vé sự kiện:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getTicketsByCustomerAPI = async (
  customerId: string
): Promise<Ticket[]> => {
  try {
    const response = await axios.get(`${API_URL}/customer/${customerId}`, {
      headers: getAuthHeaders(),
    });
    return response.data.data;
  } catch (error: any) {
    console.error(
      "Lỗi khi lấy Tickets của Customer:",
      error.response?.data || error.message
    );
    throw error.response?.data || error;
  }
};

export const getTicketByIdAPI = async (id: string): Promise<Ticket> => {
  try {
    const response = await axios.get(`${API_URL}/${id}`, {
      headers: getAuthHeaders(),
    });
    return response.data.data;
  } catch (error: any) {
    console.error("Lỗi khi lấy Ticket:", error.response?.data || error.message);
    throw error.response?.data || error;
  }
};

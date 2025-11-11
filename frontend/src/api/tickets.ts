import axios from "axios";
import Cookies from "js-cookie";
import { Ticket } from "@/types/Ticket";

const API_URL = "http://localhost:8000/api/tickets";

const getAuthHeaders = () => {
  const token = Cookies.get("token");
  if (!token) {
    throw new Error("Authentication token not found.");
  }
  return { Authorization: `Bearer ${token}` };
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

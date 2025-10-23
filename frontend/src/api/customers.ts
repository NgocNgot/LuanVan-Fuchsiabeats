// File: src/api/customers.ts
import axios from "axios";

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

// Dựa trên AddressModel.js từ backend
export interface Address {
  _id: string;
  customer: string; // ID của customer
  fullName: string;
  phone: string;
  street: string;
  ward: string;
  city: string;
  isDefault: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Kiểu dữ liệu cho việc tạo hoặc cập nhật địa chỉ (không cần _id, customer, timestamps)
export type AddressPayload = Omit<
  Address,
  "_id" | "customer" | "createdAt" | "updatedAt"
>;

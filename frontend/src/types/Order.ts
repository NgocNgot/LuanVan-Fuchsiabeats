import { Payment } from "./Payment";
import { Address } from "./Address";

export interface OrderProduct {
  _id: string;
  name: string;
  images: string[];
  slug: string;
}
// Định nghĩa cho một sản phẩm trong đơn hàng
export interface OrderItem {
  _id: string;
  quantity: number;
  price: number; // Giá tại thời điểm đặt hàng
  product: string | OrderProduct;
}
export interface OrderStatusHistory {
  status: string;
  timestamp: string;
}

export interface Order {
  _id: string;
  customer: string;
  items: OrderItem[];
  shippingAddress: Address | string | null;
  subtotal: number;
  shippingFee: number;
  voucher?: {
    _id: string;
    voucherCode: string;
  };
  discountAmount?: number;
  totalAmount: number;
  status: "Pending" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  statusHistory?: OrderStatusHistory[];
  payment: string | Payment;
  createdAt: string;
  updatedAt: string;
}

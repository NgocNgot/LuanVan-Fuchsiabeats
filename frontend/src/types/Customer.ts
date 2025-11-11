import { User } from "./User";

export interface Notification {
  _id: string;
  message: string;
  orderId: string;
  oldStatus?: string;
  newStatus?: string;
  isRead: boolean;
  createdAt: string;
}
export interface Customer {
  id: string;
  user: User;
  shippingAddresses: string[];
  notifications?: Notification[];
  createdAt: string;
  updatedAt: string;
}

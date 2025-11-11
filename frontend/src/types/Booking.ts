import { Ticket } from "./Ticket";
import { Event } from "./Event";
import { Payment } from "./Payment"; // Giả sử bạn có type Payment

export interface BookingStatusHistory {
  status: string;
  timestamp: string;
}

export interface Booking {
  _id: string;
  customer: string; // Hoặc Customer
  event: string | Event;
  tickets: string[] | Ticket[];
  totalAmount: number;
  payment: string | Payment;
  status: "Pending" | "Succeeded" | "Failed" | "Cancelled";
  statusHistory: BookingStatusHistory[];
  createdAt: string;
}

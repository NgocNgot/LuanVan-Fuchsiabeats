import { EventSeat } from "./EventSeat";
import { Event } from "./Event";
import { Booking } from "./Booking";

export interface Ticket {
  _id: string;
  booking: string | Booking;
  customer: string;
  event: string | Event;
  eventSeat: string | EventSeat;
  price: number;
  qrCode?: string;
  createdAt: string;
}

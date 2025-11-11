import { Seat } from "./Seat";
import { Event } from "./Event";

export interface EventSeat {
  _id: string;
  event: string | Event;
  seat: Seat | string;
  isBooked: boolean;
  createdAt: string;
  updatedAt: string;
}

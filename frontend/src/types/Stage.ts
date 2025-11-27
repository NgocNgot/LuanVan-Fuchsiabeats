import { Seat } from "./Seat";

export interface Stage {
  _id: string;
  name: string;
  modelUrl?: string;
  seats: Seat[] | string[];
  seatCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

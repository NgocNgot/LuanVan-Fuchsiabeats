import { Zone } from "./Zone";

export interface Seat {
  _id: string;
  seatNumber: string;
  zone: string | Zone;
  stage: string;
  position: {
    x: number;
    y: number;
    z: number;
  };
  createdAt: string;
  updatedAt: string;
}

import { Stage } from "./Stage";
import { Zone } from "./Zone";
// Tách PlaceSchema ra cho rõ ràng
export interface Place {
  name: string;
  address: string;
  city: string;
}

export interface Event {
  _id: string;
  name: string;
  slug: string;
  image: string;
  description: string[];
  eventType:
    | "Concert"
    | "Đêm nhạc"
    | "Fanmeeting"
    | "Fansite"
    | "Kịch"
    | "Lễ hội";
  time: string;
  place: Place;
  stage: string | Stage;
  zones: string[] | Zone[];
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Zone {
  _id: string;
  name: string;
  price: number;
  benefits?: string;
  type: "Standing" | "Seated" | "VIP";
  color?: string;
  stage: string;
  createdAt: string;
  updatedAt: string;
}

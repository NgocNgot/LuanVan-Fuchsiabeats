export interface Payment {
  _id: string;
  order: string;
  booking: string;
  stripePaymentIntentId: string;
  status: "succeeded" | "pending" | "failed";
  amount: number;
  currency: string;
  createdAt: string;
  updatedAt: string;
}

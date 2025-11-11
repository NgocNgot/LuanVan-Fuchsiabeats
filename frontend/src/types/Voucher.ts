// types/Voucher.ts

export interface Voucher {
  _id: string;
  voucherCode: string;
  description: string;
  discountType: "PERCENT" | "FIXED";
  discountValue: number;
  maxDiscountAmount?: number;
  minOrderAmount: number;
  startDate: string;
  endDate: string;
  usageLimit: number;
  usedCount: number;
}

export interface ApplyVoucherResponse {
  voucherId: string;
  voucherCode: string;
  discount: number;
  finalAmount: number;
  usedCount: number;
  remainingUses: number;
}

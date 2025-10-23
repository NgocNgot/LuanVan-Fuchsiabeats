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

// Dùng cho response của API /apply
export interface ApplyVoucherResponse {
  voucherId: string; // Quan trọng: Thêm ID để gửi lên server khi tạo order
  voucherCode: string;
  discount: number;
  finalAmount: number; // Giá trị cuối cùng của đơn hàng
  usedCount: number;
  remainingUses: number;
}

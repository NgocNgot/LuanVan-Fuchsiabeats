const mongoose = require("mongoose");

const VoucherSchema = new mongoose.Schema(
    {
        description: {
            type: String,
            required: true,
            trim: true,
        },
        discountType: {
            type: String,
            enum: ["PERCENT", "FIXED"],
            required: true,
        },
        discountValue: {
            type: Number,
            required: true,
        },
        maxDiscountAmount: {
            type: Number, // Giới hạn số tiền giảm tối đa (nếu discountType = PERCENT)
            default: null,
        },
        minOrderAmount: {
            type: Number, // Giá trị đơn hàng tối thiểu để áp dụng voucher
            default: 0,
        },
        startDate: {
            type: Date,
            required: true,
        },
        endDate: {
            type: Date,
            required: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        usageLimit: {
            type: Number, // Số lần có thể sử dụng tối đa
            default: 1,
        },
        usedCount: {
            type: Number, // Đã sử dụng bao nhiêu lần
            default: 0,
        },
        voucherCode: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Voucher", VoucherSchema);

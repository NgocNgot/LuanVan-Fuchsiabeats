const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema({
    quantity: { type: Number, required: true },
    price: { type: Number, required: true },
    product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
    },
});
const StatusHistorySchema = new mongoose.Schema({
    status: {
        type: String,
        enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled", "Failed"],
        required: true,
    },
    timestamp: { type: Date, default: Date.now },
});

const OrderSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Customer",
            required: true,
        },
        items: [OrderItemSchema],
        shippingAddress: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Address",
            required: true,
        },
        subtotal: {
            type: Number,
            required: true,
        },
        shippingFee: {
            type: Number,
            required: true,
            default: 0,
        },
        voucher: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Voucher",
            default: null,
        },
        discountAmount: {
            type: Number,
            default: 0,
        },
        totalAmount: {
            type: Number,
            required: true,
        },
        status: {
            type: String,
            enum: ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"],
            default: "Pending",
        },
        statusHistory: [StatusHistorySchema],
        payment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Payment",
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Order", OrderSchema);

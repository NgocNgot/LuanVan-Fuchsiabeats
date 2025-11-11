const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const bookingStatusHistorySchema = new Schema(
    {
        status: {
            type: String,
            required: true,
        },
        timestamp: {
            type: Date,
            default: Date.now,
        },
    },
    { _id: false }
);

const bookingSchema = new Schema(
    {
        customer: {
            type: Schema.Types.ObjectId,
            ref: "Customer",
            required: true,
        },
        event: {
            type: Schema.Types.ObjectId,
            ref: "Event",
            required: true,
        },
        tickets: [
            {
                type: Schema.Types.ObjectId,
                ref: "Ticket",
            },
        ],
        totalAmount: {
            type: Number,
            required: true,
        },
        payment: {
            type: Schema.Types.ObjectId,
            ref: "Payment",
        },
        status: {
            type: String,
            enum: ["Pending", "Succeeded", "Failed", "Cancelled"],
            default: "Pending",
        },
        statusHistory: [bookingStatusHistorySchema],
    },
    { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
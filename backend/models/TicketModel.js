const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ticketSchema = new Schema(
    {
        booking: {
            type: Schema.Types.ObjectId,
            ref: "Booking",
            required: true,
        },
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
        eventSeat: {
            type: Schema.Types.ObjectId,
            ref: "EventSeat",
            required: true,
        },
        price: {
            type: Number,
            required: true,
        },
        qrCode: {
            type: String, // Sẽ tạo sau
            required: false,
        },
    },
    {
        timestamps: true,
        collection: 'tickets'
    }
);

module.exports = mongoose.model("Ticket", ticketSchema);
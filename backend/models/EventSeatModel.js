// models/EventSeatModel.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const EventSeatSchema = new Schema(
    {
        event: {
            type: Schema.Types.ObjectId,
            ref: "Event",
            required: true,
        },
        seat: {
            type: Schema.Types.ObjectId,
            ref: "Seat",
            required: true,
        },
        isBooked: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
        collection: 'eventSeats'
    }
);

module.exports = mongoose.model("EventSeat", EventSeatSchema);
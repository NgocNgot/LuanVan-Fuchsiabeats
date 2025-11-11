const mongoose = require("mongoose");

const SeatSchema = new mongoose.Schema(
    {
        seatNumber: { type: String, required: true },
        //isBooked: { type: Boolean, default: false },
        zone: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Zone",
            required: true
        },
        stage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Stage",
            required: true
        },
        position: {
            x: { type: Number, required: true },
            y: { type: Number, required: true },
            z: { type: Number, required: true },
        }
    },
    {
        timestamps: true,
        collection: 'seats'
    }
);

module.exports = mongoose.model("Seat", SeatSchema);
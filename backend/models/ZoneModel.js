const mongoose = require("mongoose");

const ZoneSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        price: { type: Number },
        benefits: { type: String },
        type: {
            type: String,
            enum: ["Standing", "Seated", "VIP"],
        },
        color: { type: String },
        stage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Stage",
        },
        seats: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Seat"
        }]
    },
    {
        timestamps: true,
        collection: 'zones'
    }
);

module.exports = mongoose.model("Zone", ZoneSchema);
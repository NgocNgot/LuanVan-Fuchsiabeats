const mongoose = require("mongoose");

const ZoneSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        price: { type: Number, required: true },
        benefits: { type: String },
        type: {
            type: String,
            enum: ["Standing", "Seated", "VIP"],
            required: true
        },
        color: { type: String },
        stage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Stage",
            required: true
        }
    },
    {
        timestamps: true,
        collection: 'zones'
    }
);

module.exports = mongoose.model("Zone", ZoneSchema);
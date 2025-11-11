const mongoose = require("mongoose");

const PlaceSchema = new mongoose.Schema({
    name: { type: String, required: true }, // VD: Sân vận động Mỹ Đình
    address: { type: String, required: true }, // VD: 1 Lê Đức Thọ
    city: { type: String, required: true } // VD: Hà Nội
}, { _id: false });

const EventSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        slug: { type: String, required: true },
        image: { type: String, required: true },
        description: [String],
        eventType: {
            type: String,
            enum: ["Concert", "Đêm nhạc", "Fanmeeting", "Fansite"],
            required: true
        },
        time: { type: Date, required: true },
        place: PlaceSchema,
        // zones: [{
        //     type: mongoose.Schema.Types.ObjectId,
        //     ref: "Zone"
        // }],
        stage: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Stage"
        },
        isPublished: { type: Boolean, default: false }
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Event", EventSchema);
// models/StageModel.js
const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const StageSchema = new Schema(
    {
        name: { type: String, required: true },
        modelUrl: { type: String },
        seats: [{
            type: Schema.Types.ObjectId,
            ref: "Seat"
        }]
    },
    { timestamps: true }
);

module.exports = mongoose.model("Stage", StageSchema);
const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema(
    {
        eventId: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        eventType: {
            type: String,
            required: true,
            trim: true,
        },
        time:
        {
            type: Date,
            trim: true,
        },
        image: {
            type: String,
            trim: true,
        },
        place:
        {
            type: String,
            trim: true,
        },
        address:
        {
            type: String,
            trim: true,
        },
        city:
        {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Event', EventSchema);

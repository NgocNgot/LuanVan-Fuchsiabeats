const mongoose = require('mongoose');

const ArtistSchema = new mongoose.Schema(
    {
        artistId: {
            type: String,
            unique: true,
            trim: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        slug: {
            type: String,
            required: true,
            trim: true,
        },
        image:
        {
            type: String,
            required: true,
            trim: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Artist', ArtistSchema);

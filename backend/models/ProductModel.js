// backend/models/ProductModel.js
const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        slug: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        images: [
            {
                type: String,
                trim: true,
            },
        ],
        stock: {
            type: Number,
            default: 0,
        },
        releaseDate: {
            type: Date,
        },
        artist: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Artist",
        },
        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
        },
        detail: {
            type: {
                type: String,
            },
            format: String,
            version: Number,
            trackList: [String],
            components: [String],
            spotifyEmbed: String,
            youtubeVideo: String,
        },
        status: {
            type: String,
            trim: true,
        },
        published: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("Product", ProductSchema);
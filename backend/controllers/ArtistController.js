const slugify = require("slugify");
const Artist = require("../models/ArtistModel");
const Product = require("../models/ProductModel");

const ArtistController = {
    getAllArtists: async (req, res) => {
        try {
            const artists = await Artist.find();
            res.json({ success: true, data: artists });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    getArtistById: async (req, res) => {
        try {
            const { id } = req.params;
            const artist = await Artist.findById(id);
            if (!artist) {
                return res.status(404).json({ success: false, message: "Artist not found" });
            }
            res.json({ success: true, data: artist });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    createArtist: async (req, res) => {
        try {
            const { name, slug, image } = req.body;

            if (!name) {
                return res.status(400).json({ success: false, message: "Name is required." });
            }

            // Generate slug if not provided
            let finalSlug = slug
                ? slug.trim()
                : slugify(name, { lower: true, strict: true });

            // Check for duplicate slug
            const existingSlug = await Artist.findOne({ slug: finalSlug });
            if (existingSlug) {
                return res.status(400).json({
                    success: false,
                    message: "Slug already exists. Please choose a different name or slug.",
                });
            }

            const newArtist = new Artist({
                name,
                slug: finalSlug,
                image, // Assume image is a URL string
                // artistId: finalSlug // Remove if not needed, rely on _id
            });

            await newArtist.save();

            res.status(201).json({
                success: true,
                message: "Artist created successfully.",
                data: newArtist,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // UPDATE ARTIST
    updateArtist: async (req, res) => {
        try {
            const { id } = req.params;
            const updateData = req.body; // { name?, slug?, image? }

            // Auto-generate slug if name is updated and slug is not provided
            if (updateData.name && !updateData.slug) {
                updateData.slug = slugify(updateData.name, { lower: true, strict: true });
            }

            // Check if the new slug conflicts with another artist
            if (updateData.slug) {
                const existingArtist = await Artist.findOne({
                    slug: updateData.slug,
                    _id: { $ne: id } // Exclude the current artist
                });
                if (existingArtist) {
                    return res.status(400).json({
                        success: false,
                        message: "Slug already exists. Please choose a different slug.",
                    });
                }
            }

            const updatedArtist = await Artist.findByIdAndUpdate(id, updateData, {
                new: true, // Return the updated document
                runValidators: true,
            });

            if (!updatedArtist) {
                return res.status(404).json({ success: false, message: "Artist not found." });
            }

            res.json({
                success: true,
                message: "Artist updated successfully.",
                data: updatedArtist,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // DELETE ARTIST
    deleteArtist: async (req, res) => {
        try {
            const { id } = req.params;

            // Check if any products are associated with this artist
            const productCount = await Product.countDocuments({ artist: id });
            if (productCount > 0) {
                return res.status(400).json({
                    success: false,
                    message: `Cannot delete artist. There are ${productCount} products associated with this artist.`,
                });
            }

            const deletedArtist = await Artist.findByIdAndDelete(id);

            if (!deletedArtist) {
                return res.status(404).json({ success: false, message: "Artist not found." });
            }

            res.json({
                success: true,
                message: "Artist deleted successfully.",
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },
};
module.exports = ArtistController;
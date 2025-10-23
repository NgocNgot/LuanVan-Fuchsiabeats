const slugify = require("slugify");
const Product = require("../models/ProductModel");
const Artist = require("../models/ArtistModel");
const Category = require("../models/CategoryModel");

const ProductController = {
    getAllProducts: async (req, res) => {
        try {
            const products = await Product.find();
            res.json({ success: true, data: products });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    getProductById: async (req, res) => {
        try {
            const { id } = req.params;
            const product = await Product.findById(id);
            if (!product) {
                return res.status(404).json({ success: false, message: "Product not found" });
            }
            res.json({ success: true, data: product });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    getProductBySlug: async (req, res) => {
        try {
            const { slug } = req.params;
            const product = await Product.findOne({ slug });
            if (!product) {
                return res.status(404).json({ success: false, message: "Product not found" });
            }
            res.json({ success: true, data: product });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getProductsByCategory: async (req, res) => {
        try {
            const { categoryId } = req.params;
            if (!categoryId) {
                return res.status(400).json({ success: false, message: "CategoryId is required" });
            }

            const products = await Product.find({ category: categoryId, published: true });
            res.json({ success: true, data: products });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getProductsByArtist: async (req, res) => {
        try {
            const { artistId } = req.params;
            if (!artistId) {
                return res.status(400).json({ success: false, message: "ArtistId is required" });
            }

            const products = await Product.find({ artist: artistId, published: true });
            res.json({ success: true, data: products });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getProductsByFormat: async (req, res) => {
        try {
            const { format } = req.params;
            if (!format) {
                return res.status(400).json({ success: false, message: "Format is required" });
            }
            const regex = new RegExp(`^${format}$`, "i");

            const products = await Product.find({ "detail.format": regex, published: true });
            res.json({ success: true, data: products });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getProductsByCategoryName: async (req, res) => {
        try {
            const { categoryName } = req.params;
            if (!categoryName) {
                return res.status(400).json({ success: false, message: "Category name is required" });
            }

            const products = await Product.find({ published: true })
                .populate("category")
                .where("category.name").equals(categoryName);

            res.json({ success: true, data: products });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getProductsByArtistSlug: async (req, res) => {
        try {
            const artistSlug = req.params.artistSlug || req.query.artistSlug;
            if (!artistSlug) {
                return res.status(400).json({ success: false, message: "Artist slug is required" });
            }

            const artist = await Artist.findOne({ slug: artistSlug });
            if (!artist) {
                return res.status(404).json({ success: false, message: "Artist not found" });
            }

            const products = await Product.find({ artist: artist._id, published: true })
                .populate("artist")
                .populate("category");

            res.json({ success: true, data: products });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getProductsWithFilters: async (req, res) => {
        try {
            const {
                artistSlug,
                minPrice,
                maxPrice,
                releaseDateFrom,
                releaseDateTo,
                format,
                categoryName,
                published,
            } = req.query;

            let query = {};
            if (published === 'true') {
                query.published = true;
            } else if (published === 'false') {
                query.published = false;
            }
            // Lọc theo price
            if (minPrice || maxPrice) {
                query.price = {};
                if (minPrice) query.price.$gte = Number(minPrice);
                if (maxPrice) query.price.$lte = Number(maxPrice);
            }

            // Lọc theo releaseDate
            if (releaseDateFrom || releaseDateTo) {
                query.releaseDate = {};
                if (releaseDateFrom) query.releaseDate.$gte = new Date(releaseDateFrom);
                if (releaseDateTo) query.releaseDate.$lte = new Date(releaseDateTo);
            }

            // Lọc theo format
            if (format) {
                query["detail.format"] = new RegExp(`^${format}$`, "i");
            }

            let products = await Product.find(query)
                .populate("artist")
                .populate("category");

            // Lọc theo artistSlug
            if (artistSlug) {
                products = products.filter(
                    (p) => p.artist && p.artist.slug === artistSlug
                );
            }
            // Lọc theo categoryName
            if (categoryName) {
                products = products.filter(
                    (p) => p.category && p.category.name === categoryName
                );
            }

            res.json({ success: true, data: products });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getProductsBySearch: async (req, res) => {
        try {
            const { q, published } = req.query;
            if (!q) {
                return res.status(400).json({ success: false, message: "Search query is required" });
            }

            // Tìm theo name, description hoặc slug (case-insensitive)
            const regex = new RegExp(q, "i");
            let baseQuery = {
                $or: [
                    { name: { $regex: regex } },
                    { description: { $regex: regex } },
                    { slug: { $regex: regex } },
                ],
            };

            if (published === 'true') {
                baseQuery.published = true;
            } else if (published === 'false') {
                baseQuery.published = false;
            }
            const products = await Product.find(baseQuery);
            res.json({ success: true, data: products });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getRelatedProducts: async (req, res) => {
        try {
            const { id } = req.params;
            const current = await Product.findById(id);

            if (!current) {
                return res.status(404).json({ success: false, message: "Product not found" });
            }

            const related = [];
            if (current.artist) {
                const sameArtist = await Product.find({
                    artist: current.artist,
                    _id: { $ne: current._id },
                    published: true,
                })
                    .sort({ releaseDate: -1 })
                    .limit(10);
                related.push(...sameArtist);
            }
            if (related.length < 10 && current.detail?.format) {
                const sameFormat = await Product.find({
                    "detail.format": current.detail.format,
                    _id: { $ne: current._id },
                    published: true
                })
                    .sort({ releaseDate: -1 })
                    .limit(10 - related.length);
                sameFormat.forEach((p) => {
                    if (!related.find((r) => r._id.equals(p._id))) related.push(p);
                });
            }
            if (related.length < 10 && current.category) {
                const sameCategory = await Product.find({
                    category: current.category,
                    _id: { $ne: current._id },
                    published: true,
                })
                    .sort({ releaseDate: -1 })
                    .limit(10 - related.length);

                sameCategory.forEach((p) => {
                    if (!related.find((r) => r._id.equals(p._id))) related.push(p);
                });
            }
            if (related.length < 10) {
                const recent = await Product.find({
                    _id: { $ne: current._id },
                    published: true,
                })
                    .sort({ releaseDate: -1 })
                    .limit(10 - related.length);

                recent.forEach((p) => {
                    if (!related.find((r) => r._id.equals(p._id))) related.push(p);
                });
            }

            res.json({ success: true, data: related });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    createProduct: async (req, res) => {
        try {
            const {
                name,
                slug,
                description,
                price,
                images,
                stock,
                releaseDate,
                artist,
                category,
                detail,
                status,
                published
            } = req.body;

            // Sinh slug nếu chưa có
            let finalSlug = slug
                ? slug.trim()
                : slugify(name, { lower: true, strict: true });

            // Kiểm tra trùng slug
            const existingSlug = await Product.findOne({ slug: finalSlug });
            if (existingSlug) {
                return res.status(400).json({
                    success: false,
                    message: "Slug đã tồn tại, vui lòng chọn tên khác.",
                });
            }

            // Kiểm tra artist tồn tại
            let artistDoc = null;
            if (artist) {
                artistDoc = await Artist.findById(artist);
                if (!artistDoc) {
                    return res.status(404).json({
                        success: false,
                        message: "Artist không tồn tại.",
                    });
                }
            }

            // Kiểm tra category tồn tại
            let categoryDoc = null;
            if (category) {
                categoryDoc = await Category.findById(category);
                if (!categoryDoc) {
                    return res.status(404).json({
                        success: false,
                        message: "Category không tồn tại.",
                    });
                }
            }

            // Tạo mới Product
            const newProduct = new Product({
                name,
                slug: finalSlug,
                description,
                price,
                images,
                stock,
                releaseDate,
                artist: artistDoc ? artistDoc._id : undefined,
                category: categoryDoc ? categoryDoc._id : undefined,
                detail,
                status,
                published
            });

            await newProduct.save();

            res.status(201).json({
                success: true,
                message: "Tạo sản phẩm thành công.",
                data: newProduct,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({
                success: false,
                message: err.message,
            });
        }
    },

    updateProduct: async (req, res) => {
        try {
            const { id } = req.params;
            const updateData = req.body;

            // Nếu cập nhật name và không cung cấp slug, tự động tạo slug mới
            if (updateData.name && !updateData.slug) {
                updateData.slug = slugify(updateData.name, { lower: true, strict: true });
            }

            // Nếu có slug, kiểm tra xem slug mới có bị trùng không
            if (updateData.slug) {
                const existingProduct = await Product.findOne({
                    slug: updateData.slug,
                    _id: { $ne: id } // Tìm sản phẩm khác có slug này
                });
                if (existingProduct) {
                    return res.status(400).json({
                        success: false,
                        message: "Slug đã tồn tại. Vui lòng chọn slug khác.",
                    });
                }
            }

            const updatedProduct = await Product.findByIdAndUpdate(id, updateData, {
                new: true, // Trả về tài liệu đã cập nhật
                runValidators: true, // Chạy validation của Mongoose
            });

            if (!updatedProduct) {
                return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm." });
            }

            res.json({
                success: true,
                message: "Cập nhật sản phẩm thành công.",
                data: updatedProduct,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    deleteProduct: async (req, res) => {
        try {
            const { id } = req.params;
            const deletedProduct = await Product.findByIdAndDelete(id);

            if (!deletedProduct) {
                return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm." });
            }

            res.json({
                success: true,
                message: "Xóa sản phẩm thành công.",
                data: deletedProduct,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

};
module.exports = ProductController;
const Category = require("../models/CategoryModel");
const Product = require("../models/ProductModel");

const CategoryController = {
    getAllCategories: async (req, res) => {
        try {
            const categories = await Category.find();
            res.json({ success: true, data: categories });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    getCategoryById: async (req, res) => {
        try {
            const { id } = req.params;
            const category = await Category.findById(id);
            if (!category) {
                return res.status(404).json({ success: false, message: "Category not found" });
            }
            res.json({ success: true, data: category });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    createCategory: async (req, res) => {
        try {
            const { name } = req.body;
            if (!name) {
                return res.status(400).json({ success: false, message: "Name là bắt buộc." });
            }
            const newCategory = new Category({ name });
            await newCategory.save();

            res.status(201).json({
                success: true,
                message: "Tạo danh mục thành công.",
                data: newCategory,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    updateCategory: async (req, res) => {
        try {
            const { id } = req.params;
            const { name } = req.body;

            if (name || id) {
                const query = { $or: [] };
                if (name) query.$or.push({ name });
                if (id) query.$or.push({ id });

                const existing = await Category.findOne({
                    ...query,
                    _id: { $ne: id }
                });

                if (existing) {
                    return res.status(400).json({ success: false, message: "Name hoặc CategoryId đã tồn tại." });
                }
            }

            const updatedCategory = await Category.findByIdAndUpdate(
                id,
                { name, id },
                { new: true, runValidators: true }
            );

            if (!updatedCategory) {
                return res.status(404).json({ success: false, message: "Không tìm thấy danh mục." });
            }

            res.json({
                success: true,
                message: "Cập nhật danh mục thành công.",
                data: updatedCategory,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    deleteCategory: async (req, res) => {
        try {
            const { id } = req.params;
            const productCount = await Product.countDocuments({ category: id });
            if (productCount > 0) {
                return res.status(400).json({
                    success: false,
                    message: `Không thể xóa danh mục. Đang có ${productCount} sản phẩm sử dụng danh mục này.`,
                });
            }

            const deletedCategory = await Category.findByIdAndDelete(id);

            if (!deletedCategory) {
                return res.status(404).json({ success: false, message: "Không tìm thấy danh mục." });
            }

            res.json({
                success: true,
                message: "Xóa danh mục thành công.",
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },
};
module.exports = CategoryController;
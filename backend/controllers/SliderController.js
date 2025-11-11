const Slider = require("../models/SliderModel");
const SliderController = {
    getAllSlider: async (req, res) => {
        try {
            const slider = await Slider.find();
            res.json({ success: true, data: slider });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getSliderById: async (req, res) => {
        try {
            const slider = await Slider.findById(req.params.id);
            if (!slider) {
                return res.status(404).json({ success: false, message: "Không tìm thấy slider" });
            }
            res.json({ success: true, data: slider });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // POST /api/sliders
    createSlider: async (req, res) => {
        try {
            const newSlider = new Slider({
                title: req.body.title,
                slug: req.body.slug,
                description: req.body.description,
                image: req.body.image,
            });

            const savedSlider = await newSlider.save();
            res.status(201).json({ success: true, data: savedSlider, message: "Tạo slider thành công" });
        } catch (err) {
            res.status(400).json({ success: false, message: "Tạo slider thất bại", error: err.message });
        }
    },

    // PUT /api/sliders/:id
    updateSlider: async (req, res) => {
        try {
            const { title, slug, description, image } = req.body;

            const updatedSlider = await Slider.findByIdAndUpdate(
                req.params.id,
                { title, slug, description, image },
                { new: true, runValidators: true } // 'new: true' để trả về tài liệu đã cập nhật
            );

            if (!updatedSlider) {
                return res.status(404).json({ success: false, message: "Không tìm thấy slider" });
            }

            res.json({ success: true, data: updatedSlider, message: "Cập nhật slider thành công" });
        } catch (err) {
            res.status(400).json({ success: false, message: "Cập nhật thất bại", error: err.message });
        }
    },

    // DELETE /api/sliders/:id
    deleteSlider: async (req, res) => {
        try {
            const deletedSlider = await Slider.findByIdAndDelete(req.params.id);

            if (!deletedSlider) {
                return res.status(404).json({ success: false, message: "Không tìm thấy slider" });
            }

            res.json({ success: true, message: "Xóa slider thành công" });
        } catch (err) {
            res.status(500).json({ success: false, message: "Xóa thất bại", error: err.message });
        }
    },

};
module.exports = SliderController;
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

};
module.exports = SliderController;
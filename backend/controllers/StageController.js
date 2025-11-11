// controllers/StageController.js
const Stage = require("../models/StageModel");
const Zone = require("../models/ZoneModel");
const Seat = require("../models/SeatModel");

const StageController = {
    // Tạo Stage
    createStage: async (req, res) => {
        try {
            const newStage = new Stage(req.body);
            const savedStage = await newStage.save();
            res.status(201).json({ success: true, data: savedStage });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Lấy tất cả Stages
    getAllStages: async (req, res) => {
        try {
            const stages = await Stage.find();
            res.json({ success: true, data: stages });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Lấy chi tiết 1 Stage (kèm Zones và Seats của nó)
    getStageById: async (req, res) => {
        try {
            const stage = await Stage.findById(req.params.id);
            if (!stage) {
                return res.status(404).json({ success: false, message: "Stage không tồn tại" });
            }

            // Lấy các Zones và Seats thuộc Stage này
            const zones = await Zone.find({ stage: stage._id });
            const seats = await Seat.find({ stage: stage._id }).populate("zone", "name price color type");

            res.json({ success: true, data: { stage, zones, seats } });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
};

module.exports = StageController;
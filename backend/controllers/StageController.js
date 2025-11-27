const Stage = require("../models/StageModel");
const Zone = require("../models/ZoneModel");
const Seat = require("../models/SeatModel");

const StageController = {

    createStage: async (req, res) => {
        try {
            const newStage = new Stage(req.body);
            const savedStage = await newStage.save();
            res.status(201).json({ success: true, data: savedStage });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getAllStages: async (req, res) => {
        try {
            const stages = await Stage.aggregate([
                {
                    $lookup: {
                        from: "seats",
                        localField: "_id",
                        foreignField: "stage",
                        as: "seatsList"
                    }
                },
                {
                    $addFields: {
                        seatCount: { $size: "$seatsList" }
                    }
                },
                {
                    $project: {
                        seatsList: 0,
                        __v: 0
                    }
                },
                { $sort: { createdAt: -1 } }
            ]);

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
            const zones = await Zone.find({ stage: stage._id });
            const seats = await Seat.find({ stage: stage._id });

            res.json({ success: true, data: { stage, zones, seats } });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    updateStage: async (req, res) => {
        try {
            const updatedStage = await Stage.findByIdAndUpdate(
                req.params.id,
                { $set: req.body },
                { new: true }
            );
            if (!updatedStage) return res.status(404).json({ success: false, message: "Stage không tồn tại" });
            res.json({ success: true, data: updatedStage });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    deleteStage: async (req, res) => {
        try {
            const deletedStage = await Stage.findByIdAndDelete(req.params.id);
            if (!deletedStage) return res.status(404).json({ success: false, message: "Stage không tồn tại" });

            res.json({ success: true, message: "Đã xóa sân khấu thành công" });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

};

module.exports = StageController;
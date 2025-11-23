const Zone = require("../models/ZoneModel");
const Event = require("../models/EventModel");
const Stage = require("../models/StageModel");

const ZoneController = {
    createZone: async (req, res) => {
        try {
            const { stage: stageId } = req.body;
            const stage = await Stage.findById(stageId);
            if (!stage) {
                return res.status(404).json({ success: false, message: "Stage không tồn tại" });
            }
            const newZone = new Zone(req.body);
            const savedZone = await newZone.save();

            res.status(201).json({ success: true, data: savedZone });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    getZonesByStage: async (req, res) => {
        try {
            const { stageId } = req.params;
            const zones = await Zone.find({ stage: stageId });
            res.json({ success: true, data: zones });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Lấy nhiều Zone theo danh sách ids
    getZonesByIds: async (req, res) => {
        try {
            const { ids } = req.query; // ids là "id1,id2,id3"
            if (!ids) return res.status(400).json({ success: false, message: "Chưa truyền ids" });

            const idsArray = ids.split(",");
            const zones = await Zone.find({ _id: { $in: idsArray } });
            res.json({ success: true, data: zones });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getAllZones: async (req, res) => {
        try {
            const zones = await Zone.find();
            res.json({ success: true, data: zones });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Cập nhật Zone
    updateZone: async (req, res) => {
        try {
            const updatedZone = await Zone.findByIdAndUpdate(
                req.params.id,
                { $set: req.body },
                { new: true }
            );
            if (!updatedZone) return res.status(404).json({ success: false, message: "Zone not found" });
            res.json({ success: true, data: updatedZone });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Xóa Zone
    deleteZone: async (req, res) => {
        try {
            const deletedZone = await Zone.findByIdAndDelete(req.params.id);
            if (!deletedZone) return res.status(404).json({ success: false, message: "Zone not found" });

            await Event.findByIdAndUpdate(deletedZone.event, {
                $pull: { zones: deletedZone._id }
            });
            res.json({ success: true, message: "Zone deleted" });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    // deleteZone: async (req, res) => {
    //     try {
    //         const deletedZone = await Zone.findByIdAndDelete(req.params.id);
    //         if (!deletedZone) return res.status(404).json({ success: false, message: "Zone not found" });

    //         // Xóa Zone ref khỏi Event
    //         await Event.findByIdAndUpdate(deletedZone.event, {
    //             $pull: { zones: deletedZone._id }
    //         });
    //         res.json({ success: true, message: "Zone deleted" });
    //     } catch (err) {
    //         res.status(500).json({ success: false, message: err.message });
    //     }
    // },
};

module.exports = ZoneController;
const Zone = require("../models/ZoneModel");
const Event = require("../models/EventModel");
const Stage = require("../models/StageModel");

const ZoneController = {
    // Tạo Zone mới và thêm vào Event
    // createZone: async (req, res) => {
    //     try {
    //         const { event: eventId, ...zoneData } = req.body;

    //         // 1. Kiểm tra Event có tồn tại không
    //         const event = await Event.findById(eventId);
    //         if (!event) {
    //             return res.status(404).json({ success: false, message: "Event không tồn tại" });
    //         }

    //         // 2. Tạo Zone mới
    //         const newZone = new Zone({
    //             ...zoneData,
    //             event: eventId
    //         });
    //         const savedZone = await newZone.save();

    //         // 3. Thêm Zone này vào mảng 'zones' của Event
    //         event.zones.push(savedZone._id);
    //         await event.save();

    //         res.status(201).json({ success: true, data: savedZone });
    //     } catch (err) {
    //         res.status(500).json({ success: false, message: err.message });
    //     }
    // },
    createZone: async (req, res) => {
        try {
            const { stage: stageId } = req.body;

            // 1. Kiểm tra Stage có tồn tại không
            const stage = await Stage.findById(stageId);
            if (!stage) {
                return res.status(404).json({ success: false, message: "Stage không tồn tại" });
            }

            // 2. Tạo Zone mới
            const newZone = new Zone(req.body); // req.body đã chứa stageId
            const savedZone = await newZone.save();

            res.status(201).json({ success: true, data: savedZone });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Lấy tất cả Zone của 1 Event
    // getZonesByEvent: async (req, res) => {
    //     try {
    //         const { eventId } = req.params;
    //         const zones = await Zone.find({ event: eventId }).populate("seats");
    //         res.json({ success: true, data: zones });
    //     } catch (err) {
    //         res.status(500).json({ success: false, message: err.message });
    //     }
    // },

    getZonesByStage: async (req, res) => {
        try {
            const { stageId } = req.params;
            const zones = await Zone.find({ stage: stageId });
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

            // Xóa Zone ref khỏi Event
            await Event.findByIdAndUpdate(deletedZone.event, {
                $pull: { zones: deletedZone._id }
            });
            res.json({ success: true, message: "Zone deleted" });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
};

module.exports = ZoneController;
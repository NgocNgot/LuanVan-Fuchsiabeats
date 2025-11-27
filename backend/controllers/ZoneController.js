const Zone = require("../models/ZoneModel");
const Event = require("../models/EventModel");
const Stage = require("../models/StageModel");
const EventSeat = require("../models/EventSeatModel");

const ZoneController = {
    createZone: async (req, res) => {
        try {
            const { stage: stageId, eventId } = req.body;
            const stage = await Stage.findById(stageId);
            if (!stage) {
                return res.status(404).json({ success: false, message: "Stage không tồn tại" });
            }
            const newZone = new Zone(req.body);
            const savedZone = await newZone.save();
            if (eventId) {
                await Event.findByIdAndUpdate(
                    eventId,
                    { $push: { zones: savedZone._id } },
                    { new: true }
                );
            }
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

    getZonesByIds: async (req, res) => {
        try {
            const { ids } = req.query;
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

    updateZone: async (req, res) => {
        try {
            const zoneId = req.params.id;
            const { seats, eventId } = req.body;
            const oldZone = await Zone.findById(zoneId);
            if (!oldZone) return res.status(404).json({ success: false, message: "Zone not found" });
            const updatedZone = await Zone.findByIdAndUpdate(
                zoneId,
                { $set: req.body },
                { new: true }
            );

            if (eventId && seats && Array.isArray(seats)) {
                const oldSeatIds = oldZone.seats.map(s => s.toString());
                const newSeatIds = seats.map(s => s.toString());
                const removedSeatIds = oldSeatIds.filter(id => !newSeatIds.includes(id));
                const addedSeatIds = newSeatIds.filter(id => !oldSeatIds.includes(id));
                if (removedSeatIds.length > 0) {
                    await EventSeat.deleteMany({
                        event: eventId,
                        seat: { $in: removedSeatIds }
                    });
                    console.log(`Đã xóa ${removedSeatIds.length} EventSeat thừa.`);
                }

                if (addedSeatIds.length > 0) {
                    const eventSeatsToCreate = addedSeatIds.map(seatId => ({
                        event: eventId,
                        seat: seatId,
                        isBooked: false
                    }));
                    await EventSeat.insertMany(eventSeatsToCreate);
                    console.log(`Đã tạo thêm ${addedSeatIds.length} EventSeat mới.`);
                }
            }

            res.json({ success: true, data: updatedZone });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    deleteZone: async (req, res) => {
        try {
            const zoneId = req.params.id;
            const zoneToDelete = await Zone.findById(zoneId);

            if (!zoneToDelete) {
                return res.status(404).json({ success: false, message: "Zone not found" });
            }

            if (zoneToDelete.seats && zoneToDelete.seats.length > 0) {
                const deleteResult = await EventSeat.deleteMany({
                    seat: { $in: zoneToDelete.seats }
                });
                console.log(`Đã xóa ${deleteResult.deletedCount} EventSeat liên quan.`);
            }
            await Event.updateMany(
                { zones: zoneId },
                { $pull: { zones: zoneId } }
            );
            await Zone.findByIdAndDelete(zoneId);

            res.json({ success: true, message: "Đã xóa Zone và toàn bộ vé liên quan." });
        } catch (err) {
            console.error("Delete Zone Error:", err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

};

module.exports = ZoneController;
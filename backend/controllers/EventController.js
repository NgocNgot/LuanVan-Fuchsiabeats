const Event = require("../models/EventModel");
const Stage = require("../models/StageModel");
const EventSeat = require("../models/EventSeatModel");

const EventController = {
    // Tạo Event mới
    createEvent: async (req, res) => {
        try {
            const newEvent = new Event(req.body);
            const savedEvent = await newEvent.save();

            if (savedEvent.stage) {
                const stage = await Stage.findById(savedEvent.stage);
                const seats = await Seat.find({ stage: stage._id });
                const eventSeatsToCreate = seats.map(seat => ({
                    event: savedEvent._id,
                    seat: seat._id,
                    isBooked: false
                }));

                if (eventSeatsToCreate.length > 0) {
                    await EventSeat.insertMany(eventSeatsToCreate);
                }
            }

            res.status(201).json({ success: true, data: savedEvent });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Lấy tất cả Event (public, đã publish)
    getAllEvents: async (req, res) => {
        try {
            const events = await Event.find({ isPublished: true })
                .sort({ time: 1 });
            res.json({ success: true, data: events });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getEventsWithFilters: async (req, res) => {
        try {
            const {
                eventType,
                city,
                timeFrom,
                timeTo
            } = req.query;
            let query = { isPublished: true };

            if (eventType) {
                query.eventType = new RegExp(`^${eventType}$`, "i");
            }

            if (city) {
                query["place.city"] = new RegExp(`^${city}$`, "i");
            }

            if (timeFrom || timeTo) {
                query.time = {};
                // Lớn hơn hoặc bằng ngày bắt đầu
                if (timeFrom) query.time.$gte = new Date(timeFrom);
                // Nhỏ hơn hoặc bằng ngày kết thúc
                if (timeTo) query.time.$lte = new Date(timeTo);
            }

            // Tìm kiếm và sắp xếp theo thời gian sự kiện
            const events = await Event.find(query).sort({ time: 1 });

            res.json({ success: true, data: events });

        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getEventById: async (req, res) => {
        try {
            const event = await Event.findById(req.params.id).populate('stage', 'name').populate('zones');

            if (!event) {
                return res.status(404).json({ success: false, message: "Không tìm thấy sự kiện" });
            }
            res.json({ success: true, data: event });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getEventBySlug: async (req, res) => {
        try {
            const { slug } = req.params;
            const event = await Event.findOne({ slug })
                .populate({
                    path: 'stage',
                    model: 'Stage',
                    populate: {
                        path: 'seats',
                        model: 'Seat'
                    }
                })
                .populate('zones');

            if (!event) {
                return res.status(404).json({ success: false, message: "Không tìm thấy sự kiện" });
            }
            res.json({ success: true, data: event });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Cập nhật Event
    updateEvent: async (req, res) => {
        try {
            const updatedEvent = await Event.findByIdAndUpdate(
                req.params.id,
                { $set: req.body },
                { new: true }
            );
            if (!updatedEvent) return res.status(404).json({ success: false, message: "Event not found" });
            res.json({ success: true, data: updatedEvent });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Xóa Event
    deleteEvent: async (req, res) => {
        try {
            const deletedEvent = await Event.findByIdAndDelete(req.params.id);
            if (!deletedEvent) return res.status(404).json({ success: false, message: "Event not found" });
            res.json({ success: true, message: "Event deleted" });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
};

module.exports = EventController;
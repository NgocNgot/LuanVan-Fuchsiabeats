const Event = require("../models/EventModel");
const Stage = require("../models/StageModel");
const EventSeat = require("../models/EventSeatModel");
const slugify = require("slugify");

const EventController = {
    // Tạo Event mới
    createEvent: async (req, res) => {
        try {
            const { name, slug } = req.body;
            let eventSlug = slug
                ? slug.trim()
                : slugify(name, { lower: true, strict: true });

            const existingSlug = await Event.findOne({ slug: eventSlug });
            if (existingSlug) {
                return res.status(400).json({
                    success: false,
                    message: "Slug đã tồn tại. Vui lòng chọn slug khác."
                });
            }

            const newEvent = new Event({
                ...req.body,
                slug: eventSlug
            });
            const savedEvent = await newEvent.save();

            res.status(201).json({ success: true, data: savedEvent });
        } catch (err) {
            if (err.code === 11000 && err.keyPattern && err.keyPattern.slug) {
                return res.status(400).json({ success: false, message: "Slug đã tồn tại." });
            }
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Lấy tất cả Event
    getAllEvents: async (req, res) => {
        try {
            const events = await Event.find({ isPublished: true })
                .sort({ time: -1 });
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
                if (timeFrom) query.time.$gte = new Date(timeFrom);
                if (timeTo) query.time.$lte = new Date(timeTo);
            }

            // Tìm kiếm và sắp xếp theo thời gian sự kiện
            const events = await Event.find(query).sort({ time: -1 });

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
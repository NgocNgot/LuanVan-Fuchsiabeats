const Event = require("../models/EventModel");
const EventController = {
    getAllEvents: async (req, res) => {
        try {
            const events = await Event.find();
            res.json({ success: true, data: events });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    getEventById: async (req, res) => {
        try {
            const { id } = req.params;
            const event = await Event.findById(id);
            if (!event) {
                return res.status(404).json({ success: false, message: "Event not found" });
            }
            res.json({ success: true, data: event });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
};
module.exports = EventController;
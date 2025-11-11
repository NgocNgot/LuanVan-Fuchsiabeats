// controllers/EventSeatController.js
const EventSeat = require("../models/EventSeatModel");

const EventSeatController = {
    // Lấy TẤT CẢ EventSeats (trạng thái ghế) cho 1 Event
    getEventSeatsByEvent: async (req, res) => {
        try {
            const { eventId } = req.params;
            const eventSeats = await EventSeat.find({ event: eventId })
                .populate({
                    path: "seat",
                    populate: {
                        path: "zone",
                        select: "name price color type" // Lấy thông tin zone
                    }
                });


            res.json({ success: true, data: eventSeats });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
};

module.exports = EventSeatController;
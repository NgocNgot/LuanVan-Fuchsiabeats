// controllers/EventSeatController.js
const EventSeat = require("../models/EventSeatModel");
const Event = require("../models/EventModel"); //
const Seat = require("../models/SeatModel");

const EventSeatController = {
    getEventSeatsByEvent: async (req, res) => {
        try {
            const { eventId } = req.params;
            const eventSeats = await EventSeat.find({ event: eventId })
                .populate({
                    path: "seat",
                    select: "seatNumber position ",

                });


            res.json({ success: true, data: eventSeats });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    createEventSeatsBulk: async (req, res) => {
        try {
            const { eventId, seatIds } = req.body; // Nhận vào EventID và mảng SeatID

            // Validate
            if (!eventId || !seatIds || !Array.isArray(seatIds)) {
                return res.status(400).json({ success: false, message: "Thiếu eventId hoặc danh sách seatIds" });
            }

            const event = await Event.findById(eventId);
            if (!event) return res.status(404).json({ success: false, message: "Event không tồn tại" });

            // Lọc những ghế chưa có trong EventSeat để tránh trùng lặp
            const existingLinks = await EventSeat.find({
                event: eventId,
                seat: { $in: seatIds }
            }).select('seat');

            const existingSeatIds = existingLinks.map(es => es.seat.toString());
            const newSeatIds = seatIds.filter(id => !existingSeatIds.includes(id));

            if (newSeatIds.length === 0) {
                return res.status(200).json({ success: true, message: "Tất cả ghế đã tồn tại trong sự kiện này." });
            }

            const payload = newSeatIds.map(seatId => ({
                event: eventId,
                seat: seatId,
                isBooked: false
            }));

            const created = await EventSeat.insertMany(payload);
            res.status(201).json({ success: true, data: created, message: `Đã thêm ${created.length} ghế vào sự kiện.` });

        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }
};



module.exports = EventSeatController;
const Ticket = require("../models/TicketModel");
const Booking = require("../models/BookingModel");

const TicketController = {
    getAllTickets: async (req, res) => {
        try {
            const tickets = await Ticket.find({})
                .populate({
                    path: "customer",
                    populate: { path: "user", select: "name email" }
                })
                .populate("event", "name time stage")
                .populate({
                    path: "eventSeat",
                    populate: {
                        path: "seat",
                        select: "seatNumber",
                    }
                })
                .sort({ createdAt: -1 });

            res.json({ success: true, data: tickets });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },
    // Lấy tất cả vé của một customer
    getTicketsByCustomer: async (req, res) => {
        try {
            const { customerId } = req.params;
            const tickets = await Ticket.find({ customer: customerId })
                .populate("event", "name image time place stage")
                .populate({
                    path: "eventSeat",
                    populate: {
                        path: "seat",
                        select: "seatNumber"
                    }
                })
                .populate("booking", "status")
                .sort({ createdAt: -1 });

            res.json({ success: true, data: tickets });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Lấy 1 vé
    getTicketById: async (req, res) => {
        try {
            const ticket = await Ticket.findById(req.params.id)
                .populate("customer")
                .populate("event")
                .populate({
                    path: "eventSeat",
                    populate: {
                        path: "seat",
                        select: "seatNumber"
                    }
                })
                .populate("booking");

            if (!ticket) {
                return res.status(404).json({ success: false, message: "Không tìm thấy vé." });
            }
            res.json({ success: true, data: ticket });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }
};

module.exports = TicketController;
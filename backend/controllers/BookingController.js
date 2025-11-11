const Booking = require("../models/BookingModel");
const Ticket = require("../models/TicketModel");
const Payment = require("../models/PaymentModel");
const Customer = require("../models/CustomerModel");
const Seat = require("../models/SeatModel");
const Zone = require("../models/ZoneModel");
const Event = require("../models/EventModel");
const EventSeat = require("../models/EventSeatModel");

const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const mongoose = require("mongoose");

const BookingController = {
    createBooking: async (req, res) => {
        const { customerId, eventId, seatIds, paymentIntentId } = req.body;

        if (!customerId || !seatIds || !paymentIntentId || !eventId || seatIds.length === 0) {
            return res.status(400).json({ success: false, message: "Thiếu thông tin cần thiết." });
        }
        try {

            const customer = await Customer.findById(customerId);
            if (!customer) throw new Error("Không tìm thấy khách hàng.");
            const event = await Event.findById(eventId);
            if (!event) throw new Error("Không tìm thấy sự kiện.");

            let paymentIntent;
            let paymentStatus = "canceled";
            try {
                paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
                if (paymentIntent && paymentIntent.status === "succeeded") {
                    paymentStatus = "succeeded";
                }
            } catch (err) {
                console.warn("Không thể lấy PaymentIntent:", err.message);
            }
            const bookingStatus = paymentStatus === "succeeded" ? "Succeeded" : "Failed";

            const eventSeats = await EventSeat.find({
                event: eventId,
                _id: { $in: seatIds }
            }).populate({
                path: "seat",
                populate: { path: "zone", select: "price" }
            });

            if (eventSeats.length !== seatIds.length) {
                throw new Error("Một số vé không hợp lệ hoặc không tìm thấy.");
            }

            let totalAmount = 0;
            const eventSeatsToUpdate = [];

            for (const es of eventSeats) {
                if (es.isBooked) {
                    throw new Error(`Vé ${es.seat.seatNumber || es.seat._id} đã được đặt.`);
                }
                if (!es.seat.zone || typeof es.seat.zone.price === 'undefined') {
                    throw new Error(`Không tìm thấy giá cho vé ${es.seat.seatNumber}.`);
                }
                totalAmount += es.seat.zone.price;
                eventSeatsToUpdate.push(es._id);
            }

            const newBooking = new Booking({
                customer: customerId,
                event: eventId,
                tickets: [],
                totalAmount: totalAmount,
                status: bookingStatus,
                statusHistory: [{ status: bookingStatus }],
            });

            const newPayment = new Payment({
                booking: newBooking._id,
                stripePaymentIntentId: paymentIntentId,
                amount: totalAmount,
                currency: "vnd",
                status: paymentStatus,
            });
            newBooking.payment = newPayment._id;

            if (paymentStatus === "succeeded") {
                const createdTickets = [];
                for (const es of eventSeats) {
                    const price = (es.seat.zone && typeof es.seat.zone.price !== 'undefined') ? es.seat.zone.price : 0;

                    const newTicket = new Ticket({
                        booking: newBooking._id,
                        customer: customerId,
                        event: eventId,
                        eventSeat: es._id,
                        price: price,
                    });
                    createdTickets.push(newTicket);
                }

                const savedTickets = await Ticket.insertMany(createdTickets);
                newBooking.tickets = savedTickets.map(t => t._id);

                await EventSeat.updateMany(
                    { _id: { $in: eventSeatsToUpdate } },
                    { $set: { isBooked: true } }
                );
            }

            await newBooking.save();
            await newPayment.save();

            return res.status(201).json({
                success: true,
                message: paymentStatus === "succeeded" ? "Đặt vé thành công!" : "Thanh toán thất bại.",
                data: newBooking,
            });

        } catch (err) {
            console.error("Lỗi khi tạo booking:", err);
            res.status(500).json({
                success: false,
                message: err.message || "Lỗi máy chủ nội bộ khi tạo đơn đặt vé."
            });
        }
    },

    // Lấy các Booking của Customer
    getBookingsByCustomer: async (req, res) => {
        try {
            const customerId = req.params.customerId;
            const bookings = await Booking.find({ customer: customerId })
                .populate("payment", "status")
                .populate("event", "name image time")
                .sort({ createdAt: -1 });

            res.json({ success: true, data: bookings });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    // Lấy chi tiết 1 Booking
    getBookingById: async (req, res) => {
        try {
            const booking = await Booking.findById(req.params.id)
                .populate({
                    path: "customer",
                    populate: { path: "user", select: "name email" }
                })
                .populate("payment", "status amount")
                .populate("event", "name image slug time place")
                .populate({
                    path: "tickets",
                    populate: {
                        path: "eventSeat",
                        populate: {
                            path: "seat",
                            select: "seatNumber",
                            populate: {
                                path: "zone",
                                select: "name type"
                            }
                        }
                    }
                });

            if (!booking) {
                return res.status(404).json({ success: false, message: "Không tìm thấy." });
            }
            res.json({ success: true, data: booking });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

};

module.exports = BookingController;
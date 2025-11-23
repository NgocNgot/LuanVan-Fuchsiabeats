const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Product = require("../models/ProductModel");
const Seat = require("../models/SeatModel");
const Zone = require("../models/ZoneModel");
const Event = require("../models/EventModel");
const EventSeat = require("../models/EventSeatModel");

const calculateOrderAmount = async (items) => {
    let subtotal = 0;
    for (const item of items) {
        const product = await Product.findById(item.id);
        if (!product) {
            throw new Error(`Sản phẩm với ID ${item.id} không tồn tại.`);
        }
        subtotal += product.price * item.quantity;
    }
    const shippingFee = subtotal > 0 ? 20000 : 0;
    return subtotal + shippingFee;
};

const calculateBookingAmount = async (seatIds) => {
    let totalAmount = 0;
    if (!seatIds || seatIds.length === 0) {
        throw new Error("Không có vé nào được chọn.");
    }

    const eventSeats = await EventSeat.find({ _id: { $in: seatIds } }).populate("seat");
    if (eventSeats.length !== seatIds.length) {
        throw new Error("Một số vé không tìm thấy hoặc không hợp lệ.");
    }
    const eventId = eventSeats[0].event;
    const event = await Event.findById(eventId);
    if (!event) throw new Error("Không tìm thấy sự kiện.");

    const zones = await Zone.find({ stage: event.stage });
    for (const es of eventSeats) {
        if (es.isBooked) {
            throw new Error(`Vé ${es.seat.seatNumber} đã được đặt. Vui lòng chọn vé khác.`);
        }
        const seatIdStr = es.seat._id.toString();
        const zone = zones.find(z => z.seats.map(s => s.toString()).includes(seatIdStr));

        if (!zone || typeof zone.price === 'undefined') {
            throw new Error(`Không tìm thấy giá cho vé ${es.seat.seatNumber} (Chưa được gán Zone).`);
        }

        totalAmount += zone.price;
    }
    return totalAmount;
};

const PaymentController = {
    createPaymentIntent: async (req, res) => {
        try {
            const { items } = req.body;

            if (!items || items.length === 0) {
                return res.status(400).json({ success: false, message: "Không có sản phẩm để thanh toán." });
            }
            const totalAmount = await calculateOrderAmount(items);

            const paymentIntent = await stripe.paymentIntents.create({
                amount: totalAmount,
                currency: "vnd",
                automatic_payment_methods: {
                    enabled: true,
                },
            });
            res.send({
                clientSecret: paymentIntent.client_secret,
                totalAmount: totalAmount
            });
        } catch (error) {
            console.error("Lỗi khi tạo Payment Intent:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    },

    createBookingPaymentIntent: async (req, res) => {
        try {
            const { seatIds } = req.body;

            const totalAmount = await calculateBookingAmount(seatIds);

            if (totalAmount === 0) {
                return res.status(400).json({ success: false, message: "Tổng tiền không thể bằng 0." });
            }

            const paymentIntent = await stripe.paymentIntents.create({
                amount: totalAmount,
                currency: "vnd",
                automatic_payment_methods: {
                    enabled: true,
                },
            });

            res.send({
                clientSecret: paymentIntent.client_secret,
                totalAmount: totalAmount
            });
        } catch (error) {
            console.error("Lỗi khi tạo Payment Intent (Booking):", error);
            res.status(500).json({ success: false, message: error.message });
        }
    },
};

module.exports = PaymentController;

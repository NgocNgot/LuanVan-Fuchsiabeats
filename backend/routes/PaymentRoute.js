const express = require("express");
const router = express.Router();
const PaymentController = require("../controllers/PaymentController");
const authMiddleware = require("../middlewares/authMiddleware");

// Áp dụng middleware để đảm bảo người dùng đã đăng nhập mới có thể thanh toán
router.use(authMiddleware);

// Tạo một Payment Intent
router.post("/create-payment-intent", PaymentController.createPaymentIntent);
router.post("/booking-intent", PaymentController.createBookingPaymentIntent);
module.exports = router;

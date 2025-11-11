const express = require("express");
const router = express.Router();
const BookingController = require("../controllers/BookingController");
const authMiddleware = require("../middlewares/authMiddleware");

router.use(authMiddleware);

router.get("/customer/:customerId", BookingController.getBookingsByCustomer);
router.get("/:id", BookingController.getBookingById);
router.post("/", BookingController.createBooking);

module.exports = router;
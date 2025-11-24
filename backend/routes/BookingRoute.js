const express = require("express");
const router = express.Router();
const BookingController = require("../controllers/BookingController");
const authMiddleware = require("../middlewares/authMiddleware");
const checkPermission = require("../middlewares/checkPermissionMiddleware");

router.use(authMiddleware);

router.get("/customer/:customerId", BookingController.getBookingsByCustomer);
router.get("/:id", BookingController.getBookingById);
router.get("/", checkPermission("GET_BOOKINGS"), BookingController.getAllBookings);
router.post("/", BookingController.createBooking);

module.exports = router;
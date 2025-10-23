const express = require("express");
const router = express.Router();
const OrderController = require("../controllers/OrderController");
const authMiddleware = require("../middlewares/authMiddleware");

// Áp dụng middleware để bảo vệ các route
router.use(authMiddleware);


router.post("/", OrderController.createOrder);

router.get("/customer/:customerId", OrderController.getOrdersByCustomer);
router.get("/:id", OrderController.getOrderById);

module.exports = router;

const express = require("express");
const router = express.Router();
const OrderController = require("../controllers/OrderController");
const authMiddleware = require("../middlewares/authMiddleware");
const checkPermission = require("../middlewares/checkPermissionMiddleware");
// Áp dụng middleware để bảo vệ các route
router.use(authMiddleware);

router.get("/customer/:customerId", OrderController.getOrdersByCustomer);
router.get(
    "/all",
    checkPermission("READ_ORDER"),
    OrderController.getAllOrders
);
router.get("/:id", OrderController.getOrderById);

router.post("/", OrderController.createOrder);
router.put(
    "/:id/status",
    checkPermission("UPDATE_ORDER"),
    OrderController.updateOrderStatus
);

module.exports = router;

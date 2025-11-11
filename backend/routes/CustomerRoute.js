const express = require("express");
const router = express.Router();
const CustomerController = require("../controllers/CustomerController");
const authMiddleware = require("../middlewares/authMiddleware");
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get(
    '/',
    authMiddleware,
    checkPermission("READ_CUSTOMER"),
    CustomerController.getAllCustomers
);
router.get("/user/:userId", authMiddleware, CustomerController.getCustomerByUserId);

router.put("/:customerId/notifications/read-all", authMiddleware, CustomerController.markAllNotificationsAsRead);

module.exports = router;

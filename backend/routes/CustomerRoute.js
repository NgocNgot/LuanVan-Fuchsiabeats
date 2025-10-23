const express = require("express");
const router = express.Router();
const CustomerController = require("../controllers/CustomerController");
const authMiddleware = require("../middlewares/authMiddleware");

// 🔒 Chỉ admin hoặc người dùng có token mới được truy cập
router.get("/", authMiddleware, CustomerController.getAllCustomers);
router.get("/user/:userId", authMiddleware, CustomerController.getCustomerByUserId);

module.exports = router;

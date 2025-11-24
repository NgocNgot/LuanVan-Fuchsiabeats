const express = require("express");
const router = express.Router();
const TicketController = require("../controllers/TicketController");
const authMiddleware = require("../middlewares/authMiddleware");
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.use(authMiddleware);

router.get("/customer/:customerId", TicketController.getTicketsByCustomer);
router.get("/:id", TicketController.getTicketById);
router.get("/", checkPermission("GET_TICKETS"), TicketController.getAllTickets);

module.exports = router;
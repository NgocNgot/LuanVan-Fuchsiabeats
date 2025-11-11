const express = require("express");
const router = express.Router();
const TicketController = require("../controllers/TicketController");
const authMiddleware = require("../middlewares/authMiddleware");

router.use(authMiddleware);

router.get("/customer/:customerId", TicketController.getTicketsByCustomer);
router.get("/:id", TicketController.getTicketById);

module.exports = router;
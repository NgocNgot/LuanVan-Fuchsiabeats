const express = require("express");
const router = express.Router();
const SeatController = require("../controllers/SeatController");

router.post("/bulk", SeatController.createSeatsBulk);

router.get("/zone/:zoneId", SeatController.getSeatsByZone);

router.put("/:id/status", SeatController.updateSeatStatus);

router.delete("/:id", SeatController.deleteSeat);

module.exports = router;
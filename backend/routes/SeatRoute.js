const express = require("express");
const router = express.Router();
const SeatController = require("../controllers/SeatController");
const authMiddleware = require('../middlewares/authMiddleware'); // BỔ SUNG
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.post("/bulk",
    authMiddleware,
    checkPermission("CREATE_SEAT"),
    SeatController.createSeatsBulk);

router.get("/zone/:zoneId", SeatController.getSeatsByZone);
router.get("/stage/:stageId", SeatController.getSeatsByStage);

router.put("/:id/status", SeatController.updateSeatStatus);
router.put("/:id",
    authMiddleware,
    checkPermission("UPDATE_SEAT"),
    SeatController.updateSeat
);

router.delete("/:id",
    authMiddleware,
    checkPermission("DELETE_SEAT"),
    SeatController.deleteSeat);

module.exports = router;
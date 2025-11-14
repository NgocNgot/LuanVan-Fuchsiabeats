const express = require("express");
const router = express.Router();
const ZoneController = require("../controllers/ZoneController");
// const authMiddleware = require("../middlewares/authMiddleware");

router.get("/stage/:stageId", ZoneController.getZonesByStage);
router.get("/ids", ZoneController.getZonesByIds);

router.post("/", ZoneController.createZone);
router.put("/:id", ZoneController.updateZone);
router.delete("/:id", ZoneController.deleteZone);

module.exports = router;
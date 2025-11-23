const express = require("express");
const router = express.Router();
const ZoneController = require("../controllers/ZoneController");
const authMiddleware = require('../middlewares/authMiddleware');
const checkPermission = require('../middlewares/checkPermissionMiddleware');


router.get("/stage/:stageId", ZoneController.getZonesByStage);
router.get("/ids", ZoneController.getZonesByIds);
router.get("/", ZoneController.getAllZones);

router.post("/",
    authMiddleware,
    checkPermission("CREATE_ZONE"),
    ZoneController.createZone);
router.put("/:id",
    authMiddleware,
    checkPermission("UPDATE_ZONE"),
    ZoneController.updateZone);
router.delete("/:id",
    authMiddleware,
    checkPermission("DELETE_ZONE"),
    ZoneController.deleteZone);

module.exports = router;
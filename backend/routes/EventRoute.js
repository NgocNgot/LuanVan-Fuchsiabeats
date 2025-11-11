const express = require("express");
const router = express.Router();
const EventController = require("../controllers/EventController");
const authMiddleware = require('../middlewares/authMiddleware');
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get("/", EventController.getAllEvents);
router.get("/slug/:slug", EventController.getEventBySlug);
router.get("/filter", EventController.getEventsWithFilters);
router.get("/:id", EventController.getEventById);
router.post(
    '/',
    authMiddleware,
    checkPermission("CREATE_EVENT"),
    EventController.createEvent
);
router.put(
    '/:id',
    authMiddleware,
    checkPermission("UPDATE_EVENT"),
    EventController.updateEvent
);

router.delete(
    '/:id',
    authMiddleware,
    checkPermission("DELETE_EVENT"),
    EventController.deleteEvent
);

module.exports = router;
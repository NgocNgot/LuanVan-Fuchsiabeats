const express = require('express');
const router = express.Router();
const EventSeatController = require('../controllers/EventSeatController');

router.get('/event/:eventId', EventSeatController.getEventSeatsByEvent);
router.post('/bulk', EventSeatController.createEventSeatsBulk);

module.exports = router;
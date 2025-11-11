const express = require('express');
const router = express.Router();
const EventSeatController = require('../controllers/EventSeatController');

router.get('/event/:eventId', EventSeatController.getEventSeatsByEvent);


module.exports = router;
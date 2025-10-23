const express = require('express');
const router = express.Router();
const SliderController = require('../controllers/SliderController');

router.get('/', SliderController.getAllSlider);

module.exports = router;
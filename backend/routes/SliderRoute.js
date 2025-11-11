const express = require('express');
const router = express.Router();
const SliderController = require('../controllers/SliderController');
const authMiddleware = require('../middlewares/authMiddleware');
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get('/', SliderController.getAllSlider);
router.get('/:id', SliderController.getSliderById);

router.post(
    '/',
    authMiddleware,
    checkPermission("MANAGE_HEADER"),
    SliderController.createSlider
);

router.put(
    '/:id',
    authMiddleware,
    checkPermission("MANAGE_HEADER"),
    SliderController.updateSlider
);

router.delete(
    '/:id',
    authMiddleware,
    checkPermission("MANAGE_HEADER"),
    SliderController.deleteSlider
);

module.exports = router;
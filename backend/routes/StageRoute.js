const express = require('express');
const router = express.Router();
const StageController = require('../controllers/StageController');
const authMiddleware = require('../middlewares/authMiddleware'); // BỔ SUNG
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get('/', StageController.getAllStages);
router.get('/:id', StageController.getStageById);

router.post(
    '/',
    authMiddleware,
    checkPermission("CREATE_STAGE"),
    StageController.createStage
);

module.exports = router;
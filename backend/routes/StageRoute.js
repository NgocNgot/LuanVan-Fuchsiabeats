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

router.put(
    '/:id',
    authMiddleware,
    checkPermission("UPDATE_STAGE"),
    StageController.updateStage
);
router.delete(
    '/:id',
    authMiddleware,
    checkPermission("DELETE_STAGE"),
    StageController.deleteStage);
module.exports = router;
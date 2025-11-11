const express = require('express');
const router = express.Router();
const RoleController = require('../controllers/RoleController.js');
const authMiddleware = require("../middlewares/authMiddleware");
const checkPermission = require('../middlewares/checkPermissionMiddleware');
router.use(authMiddleware);

router.get(
    '/',
    checkPermission("MANAGE_ROLE"),
    RoleController.getAllRoles
);

router.put(
    '/:id/permissions',
    checkPermission("MANAGE_ROLE"),
    RoleController.updateRolePermissions
);

module.exports = router;
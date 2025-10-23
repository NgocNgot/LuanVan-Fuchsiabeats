const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/CategoryController');
const authMiddleware = require('../middlewares/authMiddleware'); // BỔ SUNG
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get('/', CategoryController.getAllCategories);
router.get("/:id", CategoryController.getCategoryById);

router.post(
    '/',
    authMiddleware,
    checkPermission("CREATE_CATEGORY"),
    CategoryController.createCategory
);

// UPDATE
router.put(
    '/:id',
    authMiddleware,
    checkPermission("UPDATE_CATEGORY"),
    CategoryController.updateCategory
);

// DELETE
router.delete(
    '/:id',
    authMiddleware,
    checkPermission("DELETE_CATEGORY"),
    CategoryController.deleteCategory
);

module.exports = router;
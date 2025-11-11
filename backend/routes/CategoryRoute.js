const express = require('express');
const router = express.Router();
const CategoryController = require('../controllers/CategoryController');
const authMiddleware = require('../middlewares/authMiddleware');
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get('/', CategoryController.getAllCategories);
router.get("/:id", CategoryController.getCategoryById);

router.post(
    '/',
    authMiddleware,
    checkPermission("CREATE_CATEGORY"),
    CategoryController.createCategory
);

router.put(
    '/:id',
    authMiddleware,
    checkPermission("UPDATE_CATEGORY"),
    CategoryController.updateCategory
);

router.delete(
    '/:id',
    authMiddleware,
    checkPermission("DELETE_CATEGORY"),
    CategoryController.deleteCategory
);

module.exports = router;
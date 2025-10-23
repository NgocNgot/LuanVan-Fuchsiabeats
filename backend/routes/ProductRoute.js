const express = require('express');
const router = express.Router();
const ProductController = require('../controllers/ProductController');
const authMiddleware = require('../middlewares/authMiddleware'); // BỔ SUNG
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get('/', ProductController.getAllProducts);
router.get("/slug/:slug", ProductController.getProductBySlug);
router.get('/filter', ProductController.getProductsWithFilters);
router.get("/category/name/:categoryName", ProductController.getProductsByCategoryName);
router.get('/category/:categoryId', ProductController.getProductsByCategory);
router.get("/artist/slug/:artistSlug", ProductController.getProductsByArtistSlug);
router.get('/artist/:artistId', ProductController.getProductsByArtist);
router.get('/format/:format', ProductController.getProductsByFormat);
router.get('/search', ProductController.getProductsBySearch);
router.get("/:id/related", ProductController.getRelatedProducts);
router.get("/:id", ProductController.getProductById);

//router.post('/', ProductController.createProduct);
router.post(
    '/',
    authMiddleware,
    checkPermission("CREATE_PRODUCT"),
    ProductController.createProduct
);

// UPDATE (ADMIN / MANAGER)
router.put(
    '/:id',
    authMiddleware,
    checkPermission("UPDATE_PRODUCT"),
    ProductController.updateProduct
);

// DELETE (ADMIN / MANAGER)
router.delete(
    '/:id',
    authMiddleware,
    checkPermission("DELETE_PRODUCT"),
    ProductController.deleteProduct
);

module.exports = router;
const express = require("express");
const router = express.Router();
const CartController = require("../controllers/CartController");
const authMiddleware = require("../middlewares/authMiddleware");

router.get("/:customerId", authMiddleware, CartController.getCartByCustomer);

router.post("/add", authMiddleware, CartController.addToCart);
router.post("/sync", authMiddleware, CartController.syncCart);
router.post("/remove", authMiddleware, CartController.removeFromCart);
router.post("/update", authMiddleware, CartController.updateQuantity);

module.exports = router;
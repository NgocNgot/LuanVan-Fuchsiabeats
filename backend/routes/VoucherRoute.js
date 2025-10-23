const express = require("express");
const router = express.Router();
const VoucherController = require("../controllers/VoucherController");
const authMiddleware = require('../middlewares/authMiddleware'); // Import middleware
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get("/", VoucherController.getAllVouchers);
router.get("/:id", VoucherController.getVoucherById);

router.post("/apply", VoucherController.applyVoucher);
router.post(
    '/',
    authMiddleware,
    checkPermission("CREATE_VOUCHER"), // Adjust permission name if needed
    VoucherController.createVoucher
);

// UPDATE (Admin / Manager)
router.put(
    '/:id',
    authMiddleware,
    checkPermission("UPDATE_VOUCHER"), // Adjust permission name if needed
    VoucherController.updateVoucher
);

// DELETE (Admin)
router.delete(
    '/:id',
    authMiddleware,
    checkPermission("DELETE_VOUCHER"), // Adjust permission name if needed
    VoucherController.deleteVoucher
);
module.exports = router;

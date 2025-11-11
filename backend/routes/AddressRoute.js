const express = require("express");
const router = express.Router();
const AddressController = require("../controllers/AddressController");
const authMiddleware = require("../middlewares/authMiddleware");
const checkPermission = require("../middlewares/checkPermissionMiddleware");

router.use(authMiddleware);

router.get("/", AddressController.getAddressesByCurrentUser);
router.get(
    "/:customerId",
    checkPermission("READ_CUSTOMER"),
    AddressController.getAddressesByCustomerId
);

router.post("/", AddressController.createAddress);
router.put("/:id", AddressController.updateAddress);
router.delete("/:id", AddressController.deleteAddress);

module.exports = router;

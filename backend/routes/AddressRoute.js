const express = require("express");
const router = express.Router();
const AddressController = require("../controllers/AddressController");
const authMiddleware = require("../middlewares/authMiddleware");

// Tất cả các route này đều yêu cầu user phải đăng nhập
router.use(authMiddleware);

// Lấy danh sách địa chỉ của user đang đăng nhập
router.get("/", AddressController.getAddressesByCurrentUser);

// Thêm địa chỉ mới
router.post("/", AddressController.createAddress);

// Cập nhật địa chỉ
router.put("/:id", AddressController.updateAddress);

// Xoá địa chỉ
router.delete("/:id", AddressController.deleteAddress);

module.exports = router;

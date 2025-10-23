// middlewares/checkPermissionMiddleware.js
const checkPermission = (requiredPermission) => {
    return (req, res, next) => {
        // `authMiddleware` phải chạy trước và gán req.user
        if (!req.user || !req.user.permissions) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền truy cập."
            });
        }

        // Kiểm tra xem user có quyền này trong mảng permissions không
        if (req.user.permissions.includes(requiredPermission)) {
            next(); // Có quyền, cho phép đi tiếp
        } else {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền thực hiện hành động này.",
            });
        }
    };
};

module.exports = checkPermission;
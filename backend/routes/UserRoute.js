const express = require('express');
const router = express.Router();
const User = require('../models/UserModel').default;
const Customer = require('../models/CustomerModel');

const UserController = require('../controllers/UserController');
const authMiddleware = require("../middlewares/authMiddleware");
const checkPermission = require('../middlewares/checkPermissionMiddleware');

router.get('/google', (req, res) => {
    const redirectUri = "http://localhost:8000/api/users/google/callback";
    const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${redirectUri}&response_type=code&scope=openid%20email%20profile`;
    res.redirect(url);
});
router.get("/me", authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user.id)
            .populate("role", "name")
            .lean();

        if (!user) {
            return res.status(404).json({ message: "User không tồn tại" });
        }

        const customer = await Customer.findOne({ user: user._id }).lean();

        res.json({
            user: {
                id: user._id,
                email: user.email,
                role: user.role?.name || "",
                name: user.name,
                phone: user.phone,
                birthdate: user.birthdate,
                gender: user.gender,
                password: user.password,
                provider: user.provider,
                isActive: user.isActive,
                createdAt: user.createdAt,
                updatedAt: user.updatedAt,
                __v: user.__v,
                lastLogin: user.lastLogin,
                customer: customer || null,
            },
        });
    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
});
router.get(
    '/staff',
    authMiddleware,
    checkPermission("MANAGE_STAFF"),
    UserController.getAllStaff
);

router.post('/register', UserController.register);
router.post('/login', UserController.login);
router.post('/google-login', UserController.googleLogin);

router.put("/me", authMiddleware, UserController.updateProfile);
router.put(
    '/:id/status',
    authMiddleware,
    checkPermission("ACTIVE_CUSTOMER"),
    UserController.updateUserStatus
);

module.exports = router;

const jwt = require("jsonwebtoken");
const UserModule = require("../models/UserModel.js");
const User = UserModule.default || UserModule;
async function authMiddleware(req, res, next) {
    const token = req.headers.authorization?.split(" ")[1] || req.cookies.token;
    if (!token) return res.status(401).json({ message: "Unauthorized" });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id).populate("role");
        if (!user) return res.status(401).json({ message: "Unauthorized" });

        req.user = {
            id: user._id,
            email: user.email,
            role: user.role.name,
            permissions: user.role.permissions || [],
        };

        next();
    } catch (err) {
        return res.status(401).json({ message: "Token không hợp lệ", error: err.message });
    }
}

module.exports = authMiddleware;

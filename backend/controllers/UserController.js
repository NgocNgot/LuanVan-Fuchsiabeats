import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/UserModel.js";
import Role from "../models/RoleModel.js";
import Customer from "../models/CustomerModel.js";
import { OAuth2Client } from "google-auth-library";

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Generate token
const generateToken = (user) => {
    return jwt.sign(
        { id: user._id, role: user.role.name }, // chỉ lưu role name cho nhẹ
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

// REGISTER LOCAL
export const register = async (req, res) => {
    try {
        const { name, email, password, phone, birthdate, gender } = req.body;
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: "Email đã tồn tại" });
        }
        const role = await Role.findOne({ name: "CUSTOMER" });
        if (!role) return res.status(400).json({ message: "Role CUS chưa có" });

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({
            name,
            email,
            phone,
            birthdate,
            gender,
            password: hashedPassword,
            role: role._id,
            provider: "local",
        });

        await newUser.save();

        // tạo document trong customers
        const customer = new Customer({ user: newUser._id });
        await customer.save();

        res.status(201).json({ message: "Đăng ký thành công", userId: newUser._id });
    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};

// LOGIN LOCAL
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email }).populate("role");
        if (!user) return res.status(400).json({ message: "Email không tồn tại" });
        if (user.provider !== "local") return res.status(400).json({ message: "Dùng Google login" });
        if (user.isActive === false) {
            return res.status(403).json({ message: "Vô hiệu hóa" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Sai mật khẩu" });

        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user);

        res.json({
            message: "Đăng nhập thành công",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role.name,
            },
        });
    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};

// LOGIN GOOGLE
export const googleLogin = async (req, res) => {
    try {
        const { tokenId } = req.body;

        // verify token từ Google
        const ticket = await client.verifyIdToken({
            idToken: tokenId,
            audience: process.env.GOOGLE_CLIENT_ID,
        });

        const { email, name, sub } = ticket.getPayload();

        let user = await User.findOne({ email });

        if (!user) {
            // lấy role Customer
            const role = await Role.findOne({ name: "CUS" });
            if (!role) return res.status(400).json({ message: "Role CUS chưa có" });

            // tạo user mới
            user = new User({
                name,
                email,
                provider: "google",
                providerID: sub,
                role: role._id,
            });
            await user.save();

            // tạo customer
            const customer = new Customer({ user: user._id });
            await customer.save();
        }

        user.lastLogin = new Date();
        await user.save();

        const token = generateToken(user);

        res.json({
            message: "Đăng nhập Google thành công",
            token,
            user: { id: user._id, name: user.name, email: user.email, role: user.role },
        });
    } catch (err) {
        res.status(500).json({ message: "Google login failed", error: err.message });
    }
};

export const updateProfile = async (req, res) => {
    try {
        const userId = req.user.id; // Lấy userId từ token đã được xác thực bởi middleware
        const { name, phone, birthdate, gender, currentPassword, newPassword } = req.body;
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: "Không tìm thấy người dùng." });
        }

        // 1. Xử lý cập nhật mật khẩu (nếu có)
        if (newPassword && currentPassword) {
            // Chỉ user đăng ký bằng 'local' mới có thể đổi mật khẩu
            if (user.provider !== "local") {
                return res.status(400).json({ message: "Tài khoản Google không thể đổi mật khẩu tại đây." });
            }

            const isMatch = await bcrypt.compare(currentPassword, user.password);
            if (!isMatch) {
                return res.status(400).json({ message: "Mật khẩu hiện tại không đúng." });
            }

            user.password = await bcrypt.hash(newPassword, 10);
        }

        // 2. Cập nhật các thông tin khác
        user.name = name || user.name;
        user.phone = phone || user.phone;
        user.birthdate = birthdate || user.birthdate;
        user.gender = gender || user.gender;

        // Lưu lại user đã cập nhật
        const updatedUser = await user.save();

        // Trả về thông tin user đã cập nhật (không bao gồm mật khẩu)
        res.json({
            message: "Cập nhật hồ sơ thành công!",
            user: {
                id: updatedUser._id,
                name: updatedUser.name,
                email: updatedUser.email,
                phone: updatedUser.phone,
                birthdate: updatedUser.birthdate,
                gender: updatedUser.gender,
                role: req.user.role, // Lấy từ middleware cho nhanh
            },
        });
    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};

export const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isActive } = req.body;

        if (typeof isActive !== 'boolean') {
            return res.status(400).json({ message: "Trạng thái 'isActive' (boolean) là bắt buộc." });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({ message: "Không tìm thấy người dùng." });
        }

        user.isActive = isActive;
        await user.save();

        res.json({
            message: `Cập nhật trạng thái người dùng ${user.name} thành công.`,
            data: {
                id: user._id,
                isActive: user.isActive
            }
        });

    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};

export const getAllStaff = async (req, res) => {
    try {
        const customerRoleId = '68c6dc40eee5198288e39057';

        const staffUsers = await User.find({ role: { $ne: customerRoleId } })
            .populate('role')
            .select('-password')
            .lean();

        res.json({
            success: true,
            data: staffUsers
        });
    } catch (err) {
        res.status(500).json({ message: "Lỗi server", error: err.message });
    }
};

// export const register = async (req, res) => {
//     try {
//         const { name, email, password, role } = req.body;

//         // check tồn tại
//         const existingUser = await User.findOne({ email });
//         if (existingUser) {
//             return res.status(400).json({ message: "Email đã tồn tại" });
//         }

//         // hash password
//         const hashedPassword = await bcrypt.hash(password, 10);

//         const newUser = new User({
//             name,
//             email,
//             password: hashedPassword,
//             role: role || "customer",
//         });

//         await newUser.save();
//         res.status(201).json({ message: "Đăng ký thành công", userId: newUser._id });
//     } catch (err) {
//         res.status(500).json({ message: "Lỗi server", error: err.message });
//     }
// };

// export const login = async (req, res) => {
//     try {
//         const { email, password } = req.body;

//         // tìm user
//         const user = await User.findOne({ email });
//         if (!user) return res.status(400).json({ message: "Email không tồn tại" });

//         // so sánh pass
//         const isMatch = await bcrypt.compare(password, user.password);
//         if (!isMatch) return res.status(400).json({ message: "Sai mật khẩu" });

//         // tạo token
//         const token = jwt.sign(
//             { id: user._id, role: user.role },
//             process.env.JWT_SECRET || "secret_key",
//             { expiresIn: "7d" }
//         );

//         res.json({
//             message: "Đăng nhập thành công",
//             token,
//             user: { id: user._id, name: user.name, email: user.email, role: user.role },
//         });
//     } catch (err) {
//         res.status(500).json({ message: "Lỗi server", error: err.message });
//     }
// };



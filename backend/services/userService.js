import bcrypt from "bcryptjs";
import User from "../models/UserModel.js";
import Role from "../models/RoleModel.js";

export const registerUser = async ({ name, email, password, phone, birthdate, gender }) => {
    const existing = await User.findOne({ email });
    if (existing) throw new Error("Email đã tồn tại");

    const role = await Role.findOne({ name: "CUS" });
    if (!role) throw new Error("Role CUS chưa có trong DB");

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
        name,
        email,
        phone,
        birthdate,
        gender,
        password: hashedPassword,
        role: role._id,
        provider: "local",
    });

    return await user.save();
};

export const loginUser = async ({ email, password }) => {
    const user = await User.findOne({ email }).populate("role");
    if (!user) throw new Error("Email không tồn tại");

    if (user.provider !== "local") throw new Error("Tài khoản này dùng Google login");

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) throw new Error("Sai mật khẩu");

    user.lastLogin = new Date();
    await user.save();

    return user;
};

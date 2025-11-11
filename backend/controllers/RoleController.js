import Role from "../models/RoleModel.js";

export const getAllRoles = async (req, res) => {
    try {
        const roles = await Role.find({ name: { $ne: "CUSTOMER" } }).lean();
        res.json({ success: true, data: roles });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

export const updateRolePermissions = async (req, res) => {
    try {
        const { id } = req.params; // Role ID
        const { permissions } = req.body; // Mảng các quyền mới

        if (!Array.isArray(permissions)) {
            return res.status(400).json({ success: false, message: "permissions phải là một mảng." });
        }

        const role = await Role.findById(id);
        if (!role) {
            return res.status(404).json({ success: false, message: "Không tìm thấy vai trò." });
        }

        role.permissions = permissions;
        await role.save();

        res.json({
            success: true,
            message: "Cập nhật quyền thành công.",
            data: role
        });

    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};
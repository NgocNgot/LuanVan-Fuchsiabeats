const Customer = require("../models/CustomerModel");

const CustomerController = {
    getAllCustomers: async (req, res) => {
        try {
            const customers = await Customer.find().populate("user");
            res.json({ success: true, data: customers });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    getCustomerByUserId: async (req, res) => {
        try {
            const { userId } = req.params;
            const customer = await Customer.findOne({ user: userId })
                .populate("user")
                .populate({
                    path: "notifications",
                    options: { sort: { createdAt: -1 } }
                });

            if (!customer) {
                return res.status(404).json({ success: false, message: "Customer not found" });
            }

            res.json({ success: true, data: customer });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    markAllNotificationsAsRead: async (req, res) => {
        try {
            const { customerId } = req.params;
            const customer = await Customer.findById(customerId);
            if (!customer) {
                return res.status(404).json({ success: false, message: "Customer not found" });
            }

            // Cập nhật tất cả thông báo chưa đọc
            let updated = false;
            customer.notifications.forEach(notif => {
                if (!notif.isRead) {
                    notif.isRead = true;
                    updated = true;
                }
            });

            if (updated) {
                await customer.save();
            }

            res.json({ success: true, message: "Đã đánh dấu tất cả là đã đọc." });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }

};

module.exports = CustomerController;

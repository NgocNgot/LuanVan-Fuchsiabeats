const Customer = require("../models/CustomerModel");

const CustomerController = {
    // Lấy tất cả customers
    getAllCustomers: async (req, res) => {
        try {
            const customers = await Customer.find().populate("user");
            res.json({ success: true, data: customers });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Lấy customer theo userId
    getCustomerByUserId: async (req, res) => {
        try {
            const { userId } = req.params;
            const customer = await Customer.findOne({ user: userId }).populate("user");

            if (!customer) {
                return res.status(404).json({ success: false, message: "Customer not found" });
            }

            res.json({ success: true, data: customer });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

};

module.exports = CustomerController;

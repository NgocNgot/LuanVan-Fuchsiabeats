const Address = require('../models/AddressModel');
const Customer = require('../models/CustomerModel');

const AddressController = {
    getAddressesByCurrentUser: async (req, res) => {
        try {
            const customer = await Customer.findOne({ user: req.user.id });
            if (!customer) {
                return res.status(404).json({ success: false, message: "Customer not found" });
            }

            const addresses = await Address.find({ customer: customer._id }).sort({ isDefault: -1, createdAt: -1 });
            res.json({ success: true, data: addresses });

        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
    getAddressesByCustomerId: async (req, res) => {
        try {
            const { customerId } = req.params;
            const customer = await Customer.findById(customerId);
            if (!customer) {
                return res.status(404).json({ success: false, message: "Customer not found" });
            }
            const addresses = await Address.find({ customer: customerId })
                .sort({ isDefault: -1, createdAt: -1 });

            res.json({ success: true, data: addresses });

        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Tạo địa chỉ mới
    createAddress: async (req, res) => {
        try {
            const customer = await Customer.findOne({ user: req.user.id });
            if (!customer) {
                return res.status(404).json({ success: false, message: "Customer not found" });
            }

            const { fullName, phone, street, ward, city, isDefault } = req.body;
            if (isDefault) {
                await Address.updateMany({ customer: customer._id }, { isDefault: false });
            }

            const newAddress = new Address({
                customer: customer._id,
                fullName,
                phone,
                street,
                ward,
                city,
                isDefault
            });

            await newAddress.save();
            customer.shippingAddresses.push(newAddress._id);
            await customer.save();

            res.status(201).json({ success: true, data: newAddress, message: "Tạo địa chỉ thành công" });

        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Cập nhật địa chỉ
    updateAddress: async (req, res) => {
        try {
            const { id } = req.params;
            const { fullName, phone, street, ward, city, isDefault } = req.body;

            const address = await Address.findById(id);
            if (!address) {
                return res.status(404).json({ success: false, message: "Địa chỉ không tồn tại" });
            }
            if (isDefault) {
                await Address.updateMany({ customer: address.customer, _id: { $ne: id } }, { isDefault: false });
            }

            const updatedAddress = await Address.findByIdAndUpdate(id, req.body, { new: true });
            res.json({ success: true, data: updatedAddress, message: "Cập nhật địa chỉ thành công" });

        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Xoá địa chỉ
    deleteAddress: async (req, res) => {
        try {
            const { id } = req.params;
            const address = await Address.findByIdAndDelete(id);
            if (!address) {
                return res.status(404).json({ success: false, message: "Địa chỉ không tồn tại" });
            }
            await Customer.findByIdAndUpdate(address.customer, {
                $pull: { shippingAddresses: address._id }
            });

            res.json({ success: true, message: "Xoá địa chỉ thành công" });

        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    }
};

module.exports = AddressController;

const Voucher = require("../models/VoucherModel");

const VoucherController = {
    // Lấy danh sách voucher
    getAllVouchers: async (req, res) => {
        try {
            const vouchers = await Voucher.find();
            res.json({ success: true, data: vouchers });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Lấy voucher theo ID
    getVoucherById: async (req, res) => {
        try {
            const { id } = req.params;
            const voucher = await Voucher.findById(id);
            if (!voucher) {
                return res
                    .status(404)
                    .json({ success: false, message: "Voucher not found" });
            }
            res.json({ success: true, data: voucher });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Áp dụng voucher cho đơn hàng
    applyVoucher: async (req, res) => {
        try {
            const { voucherCode, orderAmount } = req.body;

            const voucher = await Voucher.findOne({ voucherCode });
            if (!voucher) {
                return res
                    .status(404)
                    .json({ success: false, message: "Mã voucher không tồn tại." });
            }

            // Kiểm tra trạng thái hợp lệ
            const now = new Date();
            if (!voucher.isActive || now < voucher.startDate || now > voucher.endDate) {
                return res
                    .status(400)
                    .json({ success: false, message: "Voucher đã hết hạn hoặc chưa hoạt động." });
            }

            // Kiểm tra giới hạn sử dụng
            if (voucher.usedCount >= voucher.usageLimit) {
                return res
                    .status(400)
                    .json({ success: false, message: "Voucher đã đạt giới hạn sử dụng." });
            }

            // Kiểm tra giá trị đơn hàng
            if (orderAmount < voucher.minOrderAmount) {
                return res.status(400).json({
                    success: false,
                    message: `Đơn hàng phải từ ${voucher.minOrderAmount.toLocaleString()}đ trở lên.`,
                });
            }

            // Tính giảm giá
            let discount = 0;
            if (voucher.discountType === "PERCENT") {
                discount = (orderAmount * voucher.discountValue) / 100;
                if (voucher.maxDiscountAmount && discount > voucher.maxDiscountAmount) {
                    discount = voucher.maxDiscountAmount;
                }
            } else if (voucher.discountType === "FIXED") {
                discount = voucher.discountValue;
            }

            const finalAmount = orderAmount - discount;

            // ✅ Tăng usedCount sau khi áp dụng thành công
            // voucher.usedCount += 1;
            // await voucher.save();

            res.json({
                success: true,
                message: "Áp dụng voucher thành công!",
                data: {
                    voucherId: voucher._id,
                    voucherCode: voucher.voucherCode,
                    discount,
                    finalAmount,
                    usedCount: voucher.usedCount,
                    remainingUses: voucher.usageLimit - voucher.usedCount,
                },
            });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    createVoucher: async (req, res) => {
        try {
            const {
                voucherCode,
                description,
                discountType,
                discountValue,
                maxDiscountAmount,
                minOrderAmount,
                startDate,
                endDate,
                usageLimit,
                isActive
            } = req.body;

            // Basic validation
            if (!voucherCode || !description || !discountType || !discountValue || !startDate || !endDate || !usageLimit) {
                return res.status(400).json({ success: false, message: "Missing required fields." });
            }

            // Check if voucher code already exists
            const existingVoucher = await Voucher.findOne({ voucherCode });
            if (existingVoucher) {
                return res.status(400).json({ success: false, message: "Voucher code already exists." });
            }

            const newVoucher = new Voucher({
                voucherCode: voucherCode.trim().toUpperCase(), // Standardize code
                description,
                discountType,
                discountValue: Number(discountValue),
                maxDiscountAmount: discountType === 'PERCENT' ? Number(maxDiscountAmount) || null : null,
                minOrderAmount: Number(minOrderAmount) || 0,
                startDate: new Date(startDate),
                endDate: new Date(endDate),
                usageLimit: Number(usageLimit),
                isActive: isActive !== undefined ? isActive : true, // Default to true if not provided
                usedCount: 0 // Initialize usedCount
            });

            await newVoucher.save();

            res.status(201).json({
                success: true,
                message: "Voucher created successfully.",
                data: newVoucher,
            });
        } catch (err) {
            console.error(err);
            // Handle specific validation errors if needed
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Cập nhật voucher
    updateVoucher: async (req, res) => {
        try {
            const { id } = req.params;
            const updateData = req.body;

            // Prevent changing usedCount directly via update
            delete updateData.usedCount;

            // Ensure dates are correctly formatted if provided
            if (updateData.startDate) updateData.startDate = new Date(updateData.startDate);
            if (updateData.endDate) updateData.endDate = new Date(updateData.endDate);

            // Check if updating voucherCode conflicts with another voucher
            if (updateData.voucherCode) {
                updateData.voucherCode = updateData.voucherCode.trim().toUpperCase();
                const existingVoucher = await Voucher.findOne({
                    voucherCode: updateData.voucherCode,
                    _id: { $ne: id } // Exclude the current voucher
                });
                if (existingVoucher) {
                    return res.status(400).json({
                        success: false,
                        message: "Voucher code already exists.",
                    });
                }
            }

            // Adjust maxDiscountAmount based on type
            if (updateData.discountType === 'FIXED') {
                updateData.maxDiscountAmount = null; // Ensure max is null for fixed type
            } else if (updateData.discountType === 'PERCENT' && updateData.maxDiscountAmount !== undefined) {
                updateData.maxDiscountAmount = Number(updateData.maxDiscountAmount) || null;
            }
            if (updateData.minOrderAmount !== undefined) updateData.minOrderAmount = Number(updateData.minOrderAmount) || 0;
            if (updateData.usageLimit !== undefined) updateData.usageLimit = Number(updateData.usageLimit) || 1;
            if (updateData.discountValue !== undefined) updateData.discountValue = Number(updateData.discountValue) || 0;


            const updatedVoucher = await Voucher.findByIdAndUpdate(id, updateData, {
                new: true, // Return the updated document
                runValidators: true,
            });

            if (!updatedVoucher) {
                return res.status(404).json({ success: false, message: "Voucher not found." });
            }

            res.json({
                success: true,
                message: "Voucher updated successfully.",
                data: updatedVoucher,
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Xóa voucher
    deleteVoucher: async (req, res) => {
        try {
            const { id } = req.params;

            // Optional: Add checks here if you need to prevent deletion under certain conditions (e.g., if recently used)

            const deletedVoucher = await Voucher.findByIdAndDelete(id);

            if (!deletedVoucher) {
                return res.status(404).json({ success: false, message: "Voucher not found." });
            }

            res.json({
                success: true,
                message: "Voucher deleted successfully.",
            });
        } catch (err) {
            console.error(err);
            res.status(500).json({ success: false, message: err.message });
        }
    },
};

module.exports = VoucherController;

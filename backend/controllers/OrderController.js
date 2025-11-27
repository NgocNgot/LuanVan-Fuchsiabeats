const Order = require("../models/OrderModel");
const Payment = require("../models/PaymentModel");
const Product = require("../models/ProductModel");
const Customer = require("../models/CustomerModel");
const Address = require("../models/AddressModel");
const Cart = require("../models/CartModel");
const Voucher = require("../models/VoucherModel");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const sendEmail = require("../config/sendEmail");
const orderEmailTemplate = require("../config/orderEmailTemplate");

const OrderController = {
    createOrder: async (req, res) => {
        try {
            const { customerId, items, shippingAddressId, paymentIntentId, voucherId, discountAmount } = req.body;
            if (!customerId || !items || !shippingAddressId || !paymentIntentId) {
                return res.status(400).json({ success: false, message: "Thiếu thông tin cần thiết để tạo đơn hàng." });
            }

            const customer = await Customer.findById(customerId).populate("user");
            if (!customer) {
                return res.status(404).json({ success: false, message: "Không tìm thấy khách hàng." });
            }

            const address = await Address.findById(shippingAddressId);
            if (!address) {
                return res.status(404).json({ success: false, message: "Không tìm thấy địa chỉ giao hàng." });
            }

            let paymentIntent;
            let paymentStatus = "canceled";
            try {
                paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
                if (paymentIntent && paymentIntent.status === "succeeded") {
                    paymentStatus = "succeeded";
                }
            } catch (err) {
                console.warn("Không thể lấy PaymentIntent:", err.message);
            }

            const orderStatus = paymentStatus === "succeeded" ? "Pending" : "Failed";

            let totalAmount = 0;
            const shippingFee = 20000;
            const orderedItems = [];
            const emailItems = [];

            for (const item of items) {
                const productId = item.product?._id || item.product || item.productId || item.id;
                const product = await Product.findById(productId);

                if (!productId) {
                    return res.status(400).json({ success: false, message: "Thiếu productId trong item" });
                }
                if (!product) {
                    return res.status(404).json({ success: false, message: "Không tìm thấy sản phẩm" });
                }

                const priceAtOrder = product.price;
                totalAmount += priceAtOrder * item.quantity;

                orderedItems.push({
                    product: product._id,
                    quantity: item.quantity,
                    price: priceAtOrder,
                });
                emailItems.push({
                    name: product.name,
                    price: priceAtOrder,
                    quantity: item.quantity,
                    // Lấy ảnh đầu tiên hoặc ảnh mặc định nếu không có
                    image: (product.images && product.images.length > 0) ? product.images[0] : "",
                });
            }

            const subtotal = totalAmount;
            const finalDiscountAmount = discountAmount || 0;
            const finalTotalAmount = subtotal + shippingFee - finalDiscountAmount;

            // Tạo Order + statusHistory
            const newOrder = new Order({
                customer: customerId,
                items: orderedItems,
                shippingAddress: shippingAddressId,
                subtotal,
                shippingFee,
                voucher: voucherId || null,
                discountAmount: finalDiscountAmount,
                totalAmount: finalTotalAmount,
                status: orderStatus,
                statusHistory: [{ status: orderStatus }],
            });
            await newOrder.save();

            // Tạo Payment gắn với Order
            const newPayment = new Payment({
                order: newOrder._id,
                stripePaymentIntentId: paymentIntentId,
                amount: finalTotalAmount,
                currency: "vnd",
                status: paymentStatus,
            });
            await newPayment.save();
            newOrder.payment = newPayment._id;
            await newOrder.save();

            if (paymentStatus === "succeeded") {
                const stockUpdatePromises = orderedItems.map(item =>
                    Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
                );
                await Promise.all(stockUpdatePromises);

                const cart = await Cart.findOne({ customer: customerId });
                if (cart) {
                    const productIdsOrdered = new Set(items.map(i => i.id));
                    cart.items = cart.items.filter(ci => !productIdsOrdered.has(ci.product.toString()));
                    await cart.save();
                }
                if (voucherId && finalDiscountAmount > 0) {
                    await Voucher.findByIdAndUpdate(voucherId, { $inc: { usedCount: 1 } });
                }
                try {
                    if (customer.user && customer.user.email) {
                        const htmlContent = orderEmailTemplate({
                            customerName: customer.user.name,
                            orderId: newOrder._id,
                            address: address,
                            items: emailItems,
                            shippingFee: shippingFee,
                            discountAmount: finalDiscountAmount,
                            totalAmount: finalTotalAmount
                        });

                        await sendEmail({
                            to: customer.user.email,
                            subject: `Xác nhận đơn hàng #${String(newOrder._id).slice(-6).toUpperCase()} - Fuchsia Beats`,
                            html: htmlContent
                        });
                        console.log(`Đã gửi email xác nhận cho đơn hàng ${newOrder._id}`);
                    } else {
                        console.warn("Không tìm thấy email của user để gửi thông báo.");
                    }
                } catch (emailError) {
                    console.error("Lỗi gửi email xác nhận:", emailError.message);
                }
            }

            return res.status(201).json({
                success: true,
                message:
                    paymentStatus === "succeeded"
                        ? "Tạo đơn hàng thành công!"
                        : "Thanh toán thất bại, đơn hàng vẫn được lưu với trạng thái Failed.",
                data: newOrder,
            });

        } catch (err) {
            console.error("Lỗi khi tạo đơn hàng:", err);
            res.status(500).json({ success: false, message: "Lỗi máy chủ nội bộ khi tạo đơn hàng." });
        }
    },

    getOrdersByCustomer: async (req, res) => {
        try {
            const customerId = req.params.customerId;
            const orders = await Order.find({ customer: customerId })
                .populate("payment", "status amount")
                .populate("shippingAddress")
                .populate("statusHistory")
                .sort({ createdAt: -1 });

            if (!orders) {
                return res.json({ success: true, data: orders });
            }
            res.json({ success: true, data: orders });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    getOrderById: async (req, res) => {
        try {
            const order = await Order.findById(req.params.id)
                .populate({
                    path: "customer",
                    populate: { path: "user", select: "name email" }
                })
                .populate("shippingAddress")
                .populate("statusHistory")
                .populate("payment", "status amount")
                .populate("voucher", "voucherCode")
                .populate({
                    path: "items.product",
                    select: "name images slug",
                });
            if (!order) {
                return res.status(404).json({ success: false, message: "Không tìm thấy đơn hàng." });
            }
            res.json({ success: true, data: order });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    getAllOrders: async (req, res) => {
        try {
            const orders = await Order.find({})
                .populate({
                    path: "customer",
                    populate: { path: "user", select: "name email" }
                })
                .populate("payment", "status amount")
                .populate({
                    path: "items.product",
                    select: "name images price"
                })
                .sort({ createdAt: -1 });

            res.json({ success: true, data: orders });
        } catch (error) {
            res.status(500).json({ success: false, message: error.message });
        }
    },

    updateOrderStatus: async (req, res) => {
        try {
            const { status } = req.body;
            const orderId = req.params.id;
            if (!status) {
                return res.status(400).json({ success: false, message: "Trạng thái là bắt buộc." });
            }
            const validStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];
            if (!validStatuses.includes(status)) {
                return res.status(400).json({ success: false, message: "Trạng thái không hợp lệ." });
            }

            const order = await Order.findById(orderId);
            if (!order) {
                return res.status(404).json({ success: false, message: "Không tìm thấy đơn hàng." });
            }
            const oldStatus = order.status;
            if (oldStatus === status) {
                return res.json({ success: true, data: order, message: "Trạng thái không thay đổi." });
            }

            // Tìm và cập nhật đơn hàng
            const updatedOrder = await Order.findByIdAndUpdate(
                orderId,
                {
                    $set: { status: status },
                    $push: {
                        statusHistory: {
                            status: status,
                            timestamp: new Date()
                        }
                    }
                },
                { new: true }
            );

            if (!updatedOrder) {
                return res.status(404).json({ success: false, message: "Không tìm thấy đơn hàng." });
            }

            try {
                if (status === "Cancelled" && oldStatus !== "Cancelled") {
                    const stockRestorePromises = updatedOrder.items.map(item =>
                        Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } })
                    );
                    await Promise.all(stockRestorePromises);

                } else if (oldStatus === "Cancelled" && status !== "Cancelled") {
                    const stockDeductPromises = updatedOrder.items.map(item =>
                        Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } })
                    );
                    await Promise.all(stockDeductPromises);
                }
            } catch (stockError) {
                console.error("Lỗi nghiêm trọng khi cập nhật stock:", stockError);
            }

            if (order.customer) {
                try {
                    const customer = await Customer.findById(order.customer);
                    if (customer) {
                        const newNotification = {
                            message: `Đơn hàng #${orderId.slice(-6).toUpperCase()} đã được chuyển sang trạng thái: ${status}`,
                            orderId: orderId,
                            oldStatus: oldStatus,
                            newStatus: status,
                            isRead: false
                        };

                        customer.notifications.push(newNotification);

                        if (customer.notifications.length > 20) {
                            customer.notifications.shift();
                        }

                        await customer.save();
                    }
                } catch (customerError) {
                    console.error("Lỗi khi cập nhật thông báo cho customer:", customerError);
                }
            }


            res.json({ success: true, data: updatedOrder, message: "Cập nhật trạng thái thành công." });
        } catch (error) {
            res.status(500).json({ success: false, message: "Lỗi máy chủ.", error: error.message });
        }
    },
};

module.exports = OrderController;

const Cart = require("../models/CartModel");
const Customer = require("../models/CustomerModel");

const CartController = {
    getCartByCustomer: async (req, res) => {
        try {
            const { customerId } = req.params;
            const cart = await Cart.findOne({ customer: customerId }).populate({
                path: "items.product",
                populate: { path: "artist", select: "name" }
            });
            if (!cart) {
                return res.json({ success: true, data: { items: [] } });
            }

            res.json({ success: true, data: cart });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    addToCart: async (req, res) => {
        try {
            const { customerId, productId, quantity } = req.body;

            if (!customerId || !productId || !quantity) {
                return res.status(400).json({ success: false, message: "Thiếu thông tin customerId, productId, hoặc quantity" });
            }

            // Kiểm tra xem customer có tồn tại không
            const customer = await Customer.findById(customerId);
            if (!customer) {
                return res.status(404).json({ success: false, message: "Không tìm thấy khách hàng" });
            }

            let cart = await Cart.findOne({ customer: customerId });

            if (!cart) {
                cart = new Cart({
                    customer: customerId,
                    items: [{ product: productId, quantity }],
                });
            } else {
                // Nếu đã có giỏ hàng -> cập nhật (Logic PUT)
                const existingItem = cart.items.find(
                    (item) => item.product.toString() === productId
                );

                if (existingItem) {
                    // Nếu sản phẩm đã có, tăng số lượng
                    existingItem.quantity += quantity;
                } else {
                    // Nếu sản phẩm chưa có, thêm vào mảng
                    cart.items.push({ product: productId, quantity });
                }
            }

            await cart.save();
            // Populate lại để trả về thông tin chi tiết của sản phẩm
            const updatedCart = await Cart.findById(cart._id).populate("items.product");

            res.status(200).json({ success: true, message: "Đã cập nhật giỏ hàng thành công", data: updatedCart });
        } catch (err) {
            console.error("Lỗi khi thêm vào giỏ hàng:", err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    // Xử lý data cart ở Local storage khi login
    syncCart: async (req, res) => {
        try {
            const { customerId, items: localItems } = req.body;

            if (!customerId || !Array.isArray(localItems)) {
                return res.status(400).json({ success: false, message: "Thiếu customerId hoặc items không hợp lệ" });
            }

            // Nếu không có sản phẩm nào cần đồng bộ thì trả về luôn
            if (localItems.length === 0) {
                return res.status(200).json({ success: true, message: "Không có sản phẩm để đồng bộ." });
            }

            const formattedItems = localItems.map(item => ({
                product: item.productId, // Chuyển đổi kiểu dữ liệu ở local storage
                quantity: item.quantity
            }));

            let cart = await Cart.findOne({ customer: customerId });
            if (!cart) {
                cart = new Cart({ customer: customerId, items: formattedItems });
            } else {
                // Nếu đã có giỏ hàng, merge sản phẩm
                formattedItems.forEach(itemToSync => {
                    const existingItem = cart.items.find(
                        (serverItem) => serverItem.product.toString() === itemToSync.product
                    );
                    if (existingItem) {
                        existingItem.quantity += itemToSync.quantity;
                    } else {
                        cart.items.push(itemToSync);
                    }
                });
            }

            await cart.save();
            const updatedCart = await Cart.findById(cart._id)
                .populate({
                    path: "items.product",
                    populate: { path: "artist", select: "name" },
                });

            res.status(200).json({ success: true, message: "Đồng bộ giỏ hàng thành công", data: updatedCart });

        } catch (err) {
            console.error("Lỗi khi đồng bộ giỏ hàng:", err);
            res.status(500).json({ success: false, message: err.message });
        }
    },

    removeFromCart: async (req, res) => {
        try {
            const { customerId, productId } = req.body;
            const cart = await Cart.findOne({ customer: customerId });
            if (!cart) return res.status(404).json({ success: false, message: "Cart not found" });

            cart.items = cart.items.filter(
                (item) => item.product.toString() !== productId
            );

            await cart.save();
            res.json({ success: true, data: cart });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },

    updateQuantity: async (req, res) => {
        try {
            const { customerId, productId, quantity } = req.body;
            const cart = await Cart.findOne({ customer: customerId });
            if (!cart) return res.status(404).json({ success: false, message: "Cart not found" });

            const item = cart.items.find(
                (item) => item.product.toString() === productId
            );
            if (!item) return res.status(404).json({ success: false, message: "Product not found in cart" });

            item.quantity = quantity;
            await cart.save();
            res.json({ success: true, data: cart });
        } catch (err) {
            res.status(500).json({ success: false, message: err.message });
        }
    },
};

module.exports = CartController;

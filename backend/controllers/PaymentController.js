const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Product = require("../models/ProductModel");

const calculateOrderAmount = async (items) => {
    let subtotal = 0;
    for (const item of items) {
        const product = await Product.findById(item.id);
        if (!product) {
            throw new Error(`Sản phẩm với ID ${item.id} không tồn tại.`);
        }
        subtotal += product.price * item.quantity;
    }
    const shippingFee = subtotal > 0 ? 20000 : 0;
    return subtotal + shippingFee;
};

const PaymentController = {
    createPaymentIntent: async (req, res) => {
        try {
            const { items } = req.body;

            if (!items || items.length === 0) {
                return res.status(400).json({ success: false, message: "Không có sản phẩm để thanh toán." });
            }
            const totalAmount = await calculateOrderAmount(items);

            const paymentIntent = await stripe.paymentIntents.create({
                amount: totalAmount,
                currency: "vnd",
                automatic_payment_methods: {
                    enabled: true,
                },
            });
            res.send({
                clientSecret: paymentIntent.client_secret,
                totalAmount: totalAmount
            });
        } catch (error) {
            console.error("Lỗi khi tạo Payment Intent:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    },
};

module.exports = PaymentController;

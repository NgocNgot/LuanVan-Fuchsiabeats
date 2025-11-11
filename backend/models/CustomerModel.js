const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema(
    {
        message: { type: String, required: true },
        orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
        oldStatus: { type: String },
        newStatus: { type: String },
        isRead: { type: Boolean, default: false },
    },
    {
        timestamps: { createdAt: true, updatedAt: false } // Chỉ cần createdAt
    }
);

const CustomerSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        shippingAddresses: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Address'
            }
        ],
        notifications: [NotificationSchema]
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Customer', CustomerSchema);

const mongoose = require('mongoose');

const CustomerSchema = new mongoose.Schema(
    {
        user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        shippingAddresses: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: 'Address'
            }
        ]
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Customer', CustomerSchema);

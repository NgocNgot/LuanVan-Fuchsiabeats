const mongoose = require('mongoose');

const SliderSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true,
        },
        slug: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        image:
        {
            type: String,
            trim: true,
        },
    },
    {
        timestamps: true,
        toJSON: {
            virtuals: true,
            transform(doc, ret) {
                ret.id = ret._id;
                delete ret._id;
                delete ret.__v;
            },
        },
        toObject: { virtuals: true },
    }
);

SliderSchema.pre('save', function (next) {
    if (!this.slug) {
        this.slug = mongoose.Types.ObjectId().toString(); // Hoặc dùng thư viện slugify
    }
    next();
});

module.exports = mongoose.model('Slider', SliderSchema);

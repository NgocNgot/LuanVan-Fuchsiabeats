import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, unique: true, sparse: true }, // nếu login google có thể null password
        phone: { type: String },
        birthdate: { type: Date },
        gender: { type: String, enum: ["Male", "Female", "Other"] },
        password: { type: String },
        role: { type: mongoose.Schema.Types.ObjectId, ref: "Role", required: true },
        provider: { type: String, default: "local" }, // "google" hoặc "local"
        providerID: { type: String }, // Google ID nếu provider=google
        isActive: { type: Boolean, default: true },
        lastLogin: { type: Date },
    },
    { timestamps: true }
);

export default mongoose.model("User", UserSchema);

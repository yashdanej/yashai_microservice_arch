import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: [true, "Username is required"],
        unique: true,
        trim: true,
        minlength: [3, "Username must be at least 3 characters long"],
        maxlength: [30, "Username cannot exceed 30 characters"],
        index: true,
    },
    email: {
        type: String,
        required: [true, "Email is required"],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, "Please fill a valid email address"],
        index: true,
    },
    password: {
        type: String,
        required: [true, "Password is required"],
        select: false, // Security: Don't return password by default
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user",
    },
    isActive: {
        type: Boolean,
        default: true,
    },
    isEmailVerified: {
        type: Boolean,
        default: false,
    },
    // Stored in MongoDB because it lasts days/weeks
    refreshToken: {
        type: String,
        select: false, // Security: Hide from standard queries
    }
}, { 
    timestamps: true 
});

const User = mongoose.model("User", userSchema);
export default User;
import mongoose from "mongoose";

const messageSchema = new mongoose.Schema({
    role: {
        type: String,
        enum: ["user", "assistant", "system", "tool"],
        required: true,
    },
    content: {
        type: String,
        required: true,
    },
}, { timestamps: true });

const chatThreadSchema = new mongoose.Schema({
    threadId: {
        type: String,
        required: true,
        unique: true,
        index: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
    },
    title: {
        type: String,
        default: "New Chat",
        trim: true,
    },
    messages: [messageSchema],
}, {
    timestamps: true,
});

const ChatThread = mongoose.model("ChatThread", chatThreadSchema);
export default ChatThread;
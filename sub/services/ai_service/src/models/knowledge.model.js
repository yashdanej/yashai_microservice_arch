import mongoose from "mongoose";

const knowledgeSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        index: true,
    },
    fileName: {
        type: String,
        required: [true, "File name is required"],
        trim: true,
    },
    fileUrl: {
        type: String,
        required: [true, "Cloudinary file URL is required"],
    },
    collectionName: {
        type: String,
        default: "agent_knowledge",
        trim: true,
    },
    chunksCount: {
        type: Number,
        default: 0,
    },
}, {
    timestamps: true,
});

const Knowledge = mongoose.model("Knowledge", knowledgeSchema);
export default Knowledge;
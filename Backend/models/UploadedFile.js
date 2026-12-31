import mongoose from "mongoose";

const UploadedFileSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    fileId: {
        type: String,
        required: true,
        unique: true
    },
    originalName: {
        type: String,
        required: true
    },
    mimeType: {
        type: String,
        required: true
    },
    kind: {
        type: String,
        enum: ["image", "document"],
        required: true
    },
    storedName: {
        type: String,
        default: ""
    },
    contentBase64: {
        type: String,
        default: ""
    },
    size: {
        type: Number,
        required: true
    },
    extractedText: {
        type: String,
        default: ""
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model("UploadedFile", UploadedFileSchema);

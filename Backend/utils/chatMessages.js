import path from "path";
import UploadedFile from "../models/UploadedFile.js";
import { UPLOAD_DIR } from "../middleware/upload.js";
import { bufferToDataUrl, fileToDataUrl } from "./fileParser.js";

export const buildGroqMessages = async (threadMessages) => {
    const groqMessages = [];
    let hasImages = false;

    for(const message of threadMessages) {
        if(message.role !== "user" || !message.attachments?.length) {
            groqMessages.push({ role: message.role, content: message.content });
            continue;
        }

        let text = message.content || "Please analyze the attached file.";
        const imageParts = [];

        for(const attachment of message.attachments) {
            if(attachment.kind === "document") {
                text += `\n\n[Document: ${attachment.originalName}]\n${attachment.extractedText || "No text could be extracted from this document."}`;
            }

            if(attachment.kind === "image") {
                hasImages = true;
                const savedFile = await UploadedFile.findOne({ fileId: attachment.fileId });
                let dataUrl = "";

                if(savedFile?.contentBase64) {
                    dataUrl = bufferToDataUrl(Buffer.from(savedFile.contentBase64, "base64"), attachment.mimeType);
                } else {
                    const filePath = path.join(UPLOAD_DIR, attachment.storedName);
                    dataUrl = await fileToDataUrl(filePath, attachment.mimeType);
                }

                imageParts.push({
                    type: "image_url",
                    image_url: { url: dataUrl }
                });
            }
        }

        if(imageParts.length) {
            groqMessages.push({
                role: "user",
                content: [{ type: "text", text }, ...imageParts]
            });
        } else {
            groqMessages.push({ role: "user", content: text });
        }
    }

    return { groqMessages, hasImages };
};

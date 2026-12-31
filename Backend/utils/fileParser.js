import fs from "fs/promises";
import mammoth from "mammoth";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
const TEXT_TYPES = new Set(["text/plain", "text/markdown", "text/csv", "application/json"]);

export const getFileKind = (mimeType) => IMAGE_TYPES.has(mimeType) ? "image" : "document";

const clipText = (text) => {
    const cleaned = (text || "").replace(/\s+\n/g, "\n").trim();
    return cleaned.slice(0, 12000);
};

export const extractDocumentTextFromBuffer = async (buffer, mimeType) => {
    if(TEXT_TYPES.has(mimeType)) {
        return clipText(buffer.toString("utf8"));
    }

    if(mimeType === "application/pdf") {
        const { PDFParse } = await import("pdf-parse");
        const parser = new PDFParse({ data: new Uint8Array(buffer) });
        const result = await parser.getText();
        if(typeof parser.destroy === "function") {
            await parser.destroy();
        }
        return clipText(result.text);
    }

    if(mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
        const result = await mammoth.extractRawText({ buffer });
        return clipText(result.value);
    }

    return "";
};

export const extractDocumentText = async (filePath, mimeType) => {
    const buffer = await fs.readFile(filePath);
    return extractDocumentTextFromBuffer(buffer, mimeType);
};

export const bufferToDataUrl = (buffer, mimeType) => {
    return `data:${mimeType};base64,${buffer.toString("base64")}`;
};

export const fileToDataUrl = async (filePath, mimeType) => {
    const buffer = await fs.readFile(filePath);
    return bufferToDataUrl(buffer, mimeType);
};

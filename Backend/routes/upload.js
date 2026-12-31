import express from "express";
import fs from "fs";
import path from "path";
import { randomUUID } from "crypto";
import auth from "../middleware/auth.js";
import upload, { UPLOAD_DIR } from "../middleware/upload.js";
import UploadedFile from "../models/UploadedFile.js";
import { extractDocumentTextFromBuffer, getFileKind } from "../utils/fileParser.js";

const router = express.Router();

router.use(auth);

router.post("/", (req, res) => {
    upload.single("file")(req, res, async (err) => {
        if(err) {
            return res.status(400).json({ error: err.message || "File upload failed" });
        }

        if(!req.file) {
            return res.status(400).json({ error: "Please choose a file" });
        }

        try {
            const kind = getFileKind(req.file.mimetype);
            const extractedText = kind === "document"
                ? await extractDocumentTextFromBuffer(req.file.buffer, req.file.mimetype)
                : "";

            const savedFile = await UploadedFile.create({
                userId: req.user.id,
                fileId: randomUUID(),
                originalName: req.file.originalname,
                mimeType: req.file.mimetype,
                kind,
                storedName: req.file.originalname,
                size: req.file.size,
                extractedText,
                contentBase64: req.file.buffer.toString("base64")
            });

            res.status(201).json({
                fileId: savedFile.fileId,
                originalName: savedFile.originalName,
                mimeType: savedFile.mimeType,
                kind: savedFile.kind,
                size: savedFile.size
            });
        } catch(parseErr) {
            console.log(parseErr);
            res.status(500).json({ error: "Failed to read the uploaded file" });
        }
    });
});

router.get("/:fileId", async (req, res) => {
    try {
        const file = await UploadedFile.findOne({ fileId: req.params.fileId, userId: req.user.id });
        if(!file) {
            return res.status(404).json({ error: "File not found" });
        }

        res.setHeader("Content-Type", file.mimeType);
        res.setHeader("Content-Disposition", `inline; filename="${file.originalName}"`);

        if(file.contentBase64) {
            return res.send(Buffer.from(file.contentBase64, "base64"));
        }

        const filePath = path.join(UPLOAD_DIR, file.storedName);
        if(!fs.existsSync(filePath)) {
            return res.status(404).json({ error: "File not found" });
        }

        fs.createReadStream(filePath).pipe(res);
    } catch(err) {
        console.log(err);
        res.status(500).json({ error: "Failed to fetch file" });
    }
});

export default router;

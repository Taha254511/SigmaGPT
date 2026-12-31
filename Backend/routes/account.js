import express from "express";
import fs from "fs/promises";
import path from "path";
import auth from "../middleware/auth.js";
import User from "../models/User.js";
import Thread from "../models/Thread.js";
import UploadedFile from "../models/UploadedFile.js";
import { UPLOAD_DIR } from "../middleware/upload.js";
import { publicUser } from "../utils/token.js";

const router = express.Router();

router.use(auth);

router.get("/", async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if(!user) {
            return res.status(401).json({error: "User not found"});
        }

        res.json({ user: publicUser(user) });
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch account info"});
    }
});

router.delete("/", async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if(!user) {
            return res.status(401).json({error: "User not found"});
        }

        const files = await UploadedFile.find({ userId: req.user.id });
        await Promise.all(files.map(async (file) => {
            try {
                await fs.unlink(path.join(UPLOAD_DIR, file.storedName));
            } catch(err) {
                if(err.code !== "ENOENT") console.log(err);
            }
        }));

        await UploadedFile.deleteMany({ userId: req.user.id });
        await Thread.deleteMany({ userId: req.user.id });
        await User.findByIdAndDelete(req.user.id);

        res.json({ success: "Account deleted successfully" });
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to delete account"});
    }
});

export default router;

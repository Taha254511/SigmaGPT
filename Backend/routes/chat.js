import express from "express";
import Thread from "../models/Thread.js";
import getGroqAPIResponse from "../utils/openai.js";
import auth from "../middleware/auth.js";
import UploadedFile from "../models/UploadedFile.js";
import { buildGroqMessages } from "../utils/chatMessages.js";

const router = express.Router();

router.use(auth);

//test
router.post("/test", async(req, res) => {
    try {
        const thread = new Thread({
            userId: req.user.id,
            threadId: "abc",
            title: "Testing New Thread2"
        });

        const response = await thread.save();
        res.send(response);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to save in DB"});
    }
});

//Get all threads
router.get("/thread", async(req, res) => {
    try {
        const threads = await Thread.find({ userId: req.user.id }).sort({updatedAt: -1});
        //descending order of updatedAt...most recent data on top
        res.json(threads);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch threads"});
    }
});

router.get("/thread/:threadId", async(req, res) => {
    const {threadId} = req.params;

    try {
        const thread = await Thread.findOne({ threadId, userId: req.user.id });

        if(!thread) {
            return res.status(404).json({error: "Thread not found"});
        }

        res.json(thread.messages);
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch chat"});
    }
});

router.delete("/thread/:threadId", async (req, res) => {
    const {threadId} = req.params;

    try {
        const deletedThread = await Thread.findOneAndDelete({ threadId, userId: req.user.id });

        if(!deletedThread) {
            return res.status(404).json({error: "Thread not found"});
        }

        res.status(200).json({success : "Thread deleted successfully"});

    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to delete thread"});
    }
});

router.post("/chat", async(req, res) => {//for sending msg and reply get from backend
    const {threadId, message, fileIds = []} = req.body;
    const userMessage = (message || "").trim() || (fileIds.length ? "Please analyze the attached file." : "");

    if(!threadId || !userMessage) {
        return res.status(400).json({error: "missing required fields"});
    }

    try {
        const uploadedFiles = fileIds.length
            ? await UploadedFile.find({ fileId: { $in: fileIds }, userId: req.user.id })
            : [];

        if(uploadedFiles.length !== fileIds.length) {
            return res.status(400).json({error: "One or more files were not found"});
        }

        const attachments = uploadedFiles.map(file => ({
            fileId: file.fileId,
            originalName: file.originalName,
            mimeType: file.mimeType,
            kind: file.kind,
            storedName: file.storedName,
            extractedText: file.extractedText
        }));

        let thread = await Thread.findOne({ threadId, userId: req.user.id });

        if(!thread) {
            const existingThread = await Thread.findOne({ threadId });
            if(existingThread) {
                return res.status(403).json({error: "You cannot access this chat"});
            }

            //create a new thread in Db
            thread = new Thread({
                userId: req.user.id,
                threadId,
                title: userMessage,
                messages: [{role: "user", content: userMessage, attachments}]
            });
        } else {
            thread.messages.push({role: "user", content: userMessage, attachments});
        }

        const { groqMessages, hasImages } = await buildGroqMessages(thread.messages);
        const assistantReply = await getGroqAPIResponse(groqMessages, hasImages);

        thread.messages.push({role: "assistant", content: assistantReply});
        thread.updatedAt = new Date();

        await thread.save();
        res.json({reply: assistantReply});
    } catch(err) {
        console.log(err);
        res.status(500).json({error: err.message || "something went wrong"});
    }
});

export default router;

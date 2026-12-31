import express from "express";
import "dotenv/config";
import cors from "cors";
import dns from "node:dns";
import mongoose from "mongoose";
import chatRoutes from "./routes/chat.js";
import authRoutes from "./routes/auth.js";
import uploadRoutes from "./routes/upload.js";
import accountRoutes from "./routes/account.js";

// Node on Windows can point DNS at 127.0.0.1, which breaks mongodb+srv SRV lookups.
dns.setServers(["1.1.1.1", "8.8.8.8"]);

const app = express();
const PORT = process.env.PORT || 8081;

app.use(express.json({ limit: "12mb" }));
app.use(cors());

const connectDB = async() => {
    if(mongoose.connection.readyState === 1) return;
    await mongoose.connect(process.env.MONGODB_URI, { family: 4 });
    console.log("Connected with Database!");
};

app.use(async (_req, res, next) => {
    try {
        await connectDB();
        next();
    } catch(err) {
        console.log("Failed to connect with Db", err.message);
        res.status(500).json({ error: "Failed to connect with Db" });
    }
});

app.get("/api/health", (_req, res) => {
    res.json({ status: "ok" });
});

app.use("/api/auth", authRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/account", accountRoutes);
app.use("/api", chatRoutes);

if(!process.env.VERCEL) {
    const server = app.listen(PORT, () => {
        console.log(`server running on ${PORT}`);
        connectDB();
    });

    server.on("error", (err) => {
        console.log("Failed to start server", err.message);
    });
}

export default app;

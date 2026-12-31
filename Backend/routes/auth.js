import express from "express";
import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import User from "../models/User.js";
import auth from "../middleware/auth.js";
import { createToken, publicUser } from "../utils/token.js";

const router = express.Router();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

router.post("/signup", async (req, res) => {
    const { name, email, password } = req.body;

    if(!name || !email || !password) {
        return res.status(400).json({error: "Name, email and password are required"});
    }

    if(password.length < 6) {
        return res.status(400).json({error: "Password must be at least 6 characters"});
    }

    try {
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if(existingUser) {
            return res.status(409).json({error: "Email is already registered"});
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            token: createToken(user),
            user: publicUser(user)
        });
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to create account"});
    }
});

router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    if(!email || !password) {
        return res.status(400).json({error: "Email and password are required"});
    }

    try {
        const user = await User.findOne({ email: email.toLowerCase() });
        if(!user || !user.password) {
            return res.status(401).json({error: "Invalid email or password"});
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch) {
            return res.status(401).json({error: "Invalid email or password"});
        }

        res.json({
            token: createToken(user),
            user: publicUser(user)
        });
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to login"});
    }
});

router.post("/google", async (req, res) => {
    const { credential } = req.body;

    if(!process.env.GOOGLE_CLIENT_ID) {
        return res.status(500).json({error: "Google login is not configured yet"});
    }

    if(!credential) {
        return res.status(400).json({error: "Google credential is required"});
    }

    try {
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });
        const payload = ticket.getPayload();
        const email = payload.email?.toLowerCase();

        if(!email) {
            return res.status(400).json({error: "Google account email is missing"});
        }

        let user = await User.findOne({ email });
        if(!user) {
            user = await User.create({
                name: payload.name || email.split("@")[0],
                email,
                googleId: payload.sub
            });
        } else if(!user.googleId) {
            user.googleId = payload.sub;
            await user.save();
        }

        res.json({
            token: createToken(user),
            user: publicUser(user)
        });
    } catch(err) {
        console.log(err);
        res.status(401).json({error: "Google login failed"});
    }
});

router.get("/me", auth, async (req, res) => {
    try {
        const user = await User.findById(req.user.id);
        if(!user) {
            return res.status(401).json({error: "User not found"});
        }

        res.json({ user: publicUser(user) });
    } catch(err) {
        console.log(err);
        res.status(500).json({error: "Failed to fetch user"});
    }
});

export default router;

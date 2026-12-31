import jwt from "jsonwebtoken";

const auth = (req, res, next) => {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if(!token) {
        return res.status(401).json({error: "Please login first"});
    }

    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET);
        next();
    } catch(err) {
        return res.status(401).json({error: "Invalid or expired login"});
    }
};

export default auth;

import jwt from "jsonwebtoken";

export const createToken = (user) => {
    return jwt.sign(
        { id: user._id.toString(), email: user.email, name: user.name },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
    );
};

export const publicUser = (user) => ({
    id: user._id.toString(),
    name: user.name,
    email: user.email
});

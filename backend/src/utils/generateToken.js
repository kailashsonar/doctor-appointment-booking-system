import jwt from "jsonwebtoken";

const generateToken = (user) => {
    const accessToken = jwt.sign(
        { _id: user._id, role: user.role },
        process.env.ACCESSTOKEN_SECRETE,
        { expiresIn: "1h" }
    );

    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 60 * 1000
    };

    return { accessToken, cookieOptions };
};

export default generateToken;

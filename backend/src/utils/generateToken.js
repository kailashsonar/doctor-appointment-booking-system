import jwt from "jsonwebtoken";

export const getAccessTokenCookieOptions = () => {
    const isProduction = process.env.NODE_ENV === "production";

    return {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 60 * 60 * 1000
    };
};

const generateToken = (user) => {
    const accessToken = jwt.sign(
        { _id: user._id, role: user.role },
        process.env.ACCESSTOKEN_SECRETE,
        { expiresIn: "1h" }
    );

    return { accessToken, cookieOptions: getAccessTokenCookieOptions() };
};

export default generateToken;

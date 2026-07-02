import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const jwtVerify = asyncHandler(async (req, res, next) => {
        const accessToken = req.cookies.accessToken;

        if (!accessToken) {
            throw new AppError("Session token is missing", 401);
        }

        let decodedData;
        try {
            decodedData = jwt.verify(accessToken, process.env.ACCESSTOKEN_SECRETE);
        } catch (error) {
            throw new AppError("Session token is invalid or expired", 401);
        }

        if (!decodedData) {
            throw new AppError("Session token is invalid", 401);
        }

        const user = await User.findById(decodedData._id).select("-password");

        if (!user) {
            throw new AppError("User not found", 404);
        }

        if (user.isBlocked) {
            throw new AppError("Your account has been blocked", 403);
        }

        req.user = {
            _id: user._id,
            username: user.username,
            role: user.role,
            email: user.email
        }

        next();
});

export default jwtVerify;

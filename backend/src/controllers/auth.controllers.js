import { uploadImageCloudinary } from "../config/cloudinary.config.js";
import { Doctor } from "../models/doctor.model.js";
import { User } from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import generateToken from "../utils/generateToken.js";

const publicUser = (user) => ({
    _id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    profileImg: user.profileImg
});

const ensureEmailAvailable = async (email) => {
    if (await User.exists({ email })) {
        throw new AppError("Email is already registered", 409);
    }
};

const createUserWithImage = async (data, file) => {
    const user = await User.create(data);
    if (!file) return user;

    try {
        const image = await uploadImageCloudinary(file.buffer, user._id);
        user.profileImg = { url: image.imgUrl, publicId: image.publicId };
        await user.save();
        return user;
    } catch (error) {
        await User.findByIdAndDelete(user._id);
        throw error;
    }
};

export const registerUser = asyncHandler(async (req, res) => {
    const { username, password, email } = req.body;
    await ensureEmailAvailable(email);
    await createUserWithImage({ username, password, email }, req.file);

    res.status(201).json({ success: true, message: "User registered successfully" });
});

export const registerDoctor = asyncHandler(async (req, res) => {
    const { username, password, email, location, specialization } = req.body;
    await ensureEmailAvailable(email);

    const user = await createUserWithImage(
        { username, password, email, role: "DOCTOR" },
        req.file
    );

    try {
        await Doctor.create({ userId: user._id, location, specialization, approvalStatus: "pending" });
    } catch (error) {
        await User.findByIdAndDelete(user._id);
        throw error;
    }

    res.status(201).json({
        success: true,
        message: "Doctor registered successfully. Admin approval is required before bookings are enabled."
    });
});

export const registerAdmin = asyncHandler(async (req, res) => {
    const { username, password, email, setupKey } = req.body;

    if (!process.env.ADMIN_SETUP_KEY || setupKey !== process.env.ADMIN_SETUP_KEY) {
        throw new AppError("Invalid admin setup key", 403);
    }

    await ensureEmailAvailable(email);
    const user = await User.create({ username, password, email, role: "ADMIN" });

    res.status(201).json({
        success: true,
        message: "Admin registered successfully",
        data: publicUser(user)
    });
});

export const login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (!user || !(await user.checkPassword(password))) {
        throw new AppError("Invalid email or password", 401);
    }
    if (user.isBlocked) {
        throw new AppError("Your account has been blocked", 403);
    }

    const { accessToken, cookieOptions } = generateToken(user);
    res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .json({ success: true, message: "Login successful", data: publicUser(user) });
});

export const logout = asyncHandler(async (req, res) => {
    const cookieOptions = { httpOnly: true, secure: true };
    res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .json({ success: true, message: "Logout successful" });
});

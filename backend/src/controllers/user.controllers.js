import { uploadImageCloudinary } from "../config/cloudinary.config.js";
import { User } from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select("-password");
    if (!user) throw new AppError("User not found", 404);

    return res.status(200).json({ success: true, message: "User fetched successfully", data: user });
});

export const updateProfileImg = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);
    if (!user) throw new AppError("User not found", 404);

    const image = await uploadImageCloudinary(req.file.buffer, user._id);
    user.profileImg = { url: image.imgUrl, publicId: image.publicId };
    await user.save();

    const safeUser = user.toObject();
    delete safeUser.password;

    return res.status(200).json({
        success: true,
        message: "Profile image updated successfully",
        data: safeUser
    });
});

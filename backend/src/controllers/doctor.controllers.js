import { Doctor } from "../models/doctor.model.js";
import { User } from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const getDoctors = asyncHandler(async (req, res) => {
        const page = req.query.page;
        const limit = 10;
        const skip = (page - 1) * limit;
        const filter = { scheduleCreated: true, approvalStatus: "approved", isBlocked: false };

        const [doctors, totalDoctorsCount] = await Promise.all([
            Doctor.find(filter).skip(skip).limit(limit).populate("userId", "-password").sort({ createdAt: -1 }),
            Doctor.countDocuments(filter)
        ]);

        return res.status(200).json({ success: true, message: "Doctors fetched successfully", data: doctors, totalDoctors: totalDoctorsCount, totalPages: Math.ceil(totalDoctorsCount / limit) });
});

export const getDoctor = asyncHandler(async (req, res) => {
        const doctor = await Doctor.findOne({ _id: req.params.id, approvalStatus: "approved", isBlocked: false }).populate("userId", "-password");

        if (!doctor) {
            throw new AppError("Doctor not found", 404);
        }

        return res.status(200).json({ success: true, message: "Doctor fetched successfully", data: doctor })
});

export const getProfile = asyncHandler(async (req, res) => {
        const id = req.user._id;

        const user = await User.findById(id).select("-password").lean();

        if (!user) {
            throw new AppError("User not found", 404);
        }

        const doctor = await Doctor.findOne({ userId: user._id }).lean();

        if (!doctor) {
            throw new AppError("Doctor profile not found", 404);
        }

        return res.status(200).json({
            success: true,
            message: "Doctor fetched successfully",
            data: { ...user, ...doctor, _id: user._id, doctorId: doctor._id }
        })
});

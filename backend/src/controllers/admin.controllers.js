import { Appointment } from "../models/appointment.model.js";
import { Doctor } from "../models/doctor.model.js";
import { User } from "../models/user.model.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const pageOptions = (page = 1, limit = 10) => ({
  limit,
  skip: (page - 1) * limit
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const [users, doctors, pendingDoctors, blockedUsers, appointmentsByStatus] = await Promise.all([
    User.countDocuments(),
    Doctor.countDocuments({ approvalStatus: "approved", isBlocked: false }),
    Doctor.countDocuments({ approvalStatus: "pending" }),
    User.countDocuments({ isBlocked: true }),
    Appointment.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
  ]);

  const appointmentStatus = appointmentsByStatus.reduce((acc, item) => {
    acc[item._id] = item.count;
    return acc;
  }, {});

  res.status(200).json({
    success: true,
    data: {
      users,
      approvedDoctors: doctors,
      pendingDoctors,
      blockedUsers,
      appointments: appointmentStatus,
      totalAppointments: Object.values(appointmentStatus).reduce((sum, count) => sum + count, 0)
    }
  });
});

export const getDoctorsForAdmin = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const { limit, skip } = pageOptions(page);
  const filter = {};

  if (req.query.status === "pending") {
    filter.approvalStatus = { $in: ["pending", null] };
  } else if (req.query.status) {
    filter.approvalStatus = req.query.status;
  }

  const [doctors, totalDoctors] = await Promise.all([
    Doctor.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("userId", "-password"),
    Doctor.countDocuments(filter)
  ]);

  res.status(200).json({ success: true, data: doctors, totalDoctors, totalPages: Math.ceil(totalDoctors / limit) });
});

export const approveDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(
    req.params.id,
    { approvalStatus: "approved", approvedAt: new Date(), approvedBy: req.user._id },
    { returnDocument: "after", runValidators: true }
  ).populate("userId", "-password");

  if (!doctor) throw new AppError("Doctor not found", 404);

  res.status(200).json({ success: true, message: "Doctor approved successfully", data: doctor });
});

export const rejectDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByIdAndUpdate(
    req.params.id,
    { approvalStatus: "rejected", approvedAt: null, approvedBy: null },
    { returnDocument: "after", runValidators: true }
  ).populate("userId", "-password");

  if (!doctor) throw new AppError("Doctor not found", 404);

  res.status(200).json({ success: true, message: "Doctor rejected", data: doctor });
});

export const blockDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findById(req.params.id);
  if (!doctor) throw new AppError("Doctor not found", 404);

  doctor.isBlocked = req.body.blocked;
  await doctor.save();
  await User.findByIdAndUpdate(doctor.userId, { isBlocked: req.body.blocked });

  const populatedDoctor = await Doctor.findById(doctor._id).populate("userId", "-password");
  res.status(200).json({
    success: true,
    message: req.body.blocked ? "Doctor blocked successfully" : "Doctor unblocked successfully",
    data: populatedDoctor
  });
});

export const getAppointmentsForAdmin = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const { limit, skip } = pageOptions(page);

  const [appointments, totalAppointments] = await Promise.all([
    Appointment.find()
      .sort({ date: -1, startTime: -1 })
      .skip(skip)
      .limit(limit)
      .populate("clientId", "username email profileImg")
      .populate({ path: "doctorId", populate: { path: "userId", select: "username email profileImg" } }),
    Appointment.countDocuments()
  ]);

  res.status(200).json({ success: true, data: appointments, totalAppointments, totalPages: Math.ceil(totalAppointments / limit) });
});

export const getUsersForAdmin = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const { limit, skip } = pageOptions(page);
  const filter = {};

  if (req.query.role) filter.role = req.query.role;

  const [users, totalUsers] = await Promise.all([
    User.find(filter).select("-password").sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter)
  ]);

  res.status(200).json({ success: true, data: users, totalUsers, totalPages: Math.ceil(totalUsers / limit) });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError("User not found", 404);
  if (user.role === "ADMIN") throw new AppError("Admin accounts cannot be deleted from this panel", 403);

  if (user.role === "DOCTOR") {
    const doctor = await Doctor.findOne({ userId: user._id });
    if (doctor) {
      await Appointment.updateMany(
        { doctorId: doctor._id, status: { $in: ["requested", "confirmed"] } },
        { $set: { status: "doctor_cancelled", doctorMessage: "Doctor account removed by admin" } }
      );
      await Doctor.findByIdAndDelete(doctor._id);
    }
  } else {
    await Appointment.updateMany(
      { clientId: user._id, status: { $in: ["requested", "confirmed"] } },
      { $set: { status: "client_cancelled" } }
    );
  }

  await User.findByIdAndDelete(user._id);
  res.status(200).json({ success: true, message: "Account deleted successfully" });
});

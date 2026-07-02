import { Appointment } from "../models/appointment.model.js";
import { Doctor } from "../models/doctor.model.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const ACTIVE_STATUSES = ["requested", "confirmed"];

const statusHistoryItem = (status, changedBy, message = "") => ({
  status,
  changedBy,
  message,
  changedAt: new Date()
});

export const createAppointment = asyncHandler(async (req, res) => {
  const { doctorId, date, startTime, endTime, message } = req.body;
  const doctor = await Doctor.findById(doctorId).populate("userId", "isBlocked");

  if (!doctor) throw new AppError("Doctor not found", 404);
  if (doctor.approvalStatus !== "approved" || doctor.isBlocked || doctor.userId?.isBlocked) {
    throw new AppError("Doctor is not available for booking", 403);
  }

  const appointmentDate = new Date(date);
  if (Number.isNaN(appointmentDate.getTime())) throw new AppError("Invalid date", 400);
  appointmentDate.setHours(0, 0, 0, 0);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const maxDate = new Date(today);
  maxDate.setDate(today.getDate() + 7);

  if (appointmentDate < tomorrow || appointmentDate > maxDate) {
    throw new AppError("Appointments can only be booked from tomorrow up to the next 7 days", 400);
  }

  const weekDay = appointmentDate.toLocaleDateString("en-US", { weekday: "long" });
  const existingAppointment = await Appointment.findOne({
    doctorId,
    date: appointmentDate,
    startTime,
    weekDay,
    status: { $in: ACTIVE_STATUSES }
  });

  if (existingAppointment) throw new AppError("Slot already booked", 409);

  const appointment = await Appointment.create({
    doctorId,
    clientId: req.user._id,
    date: appointmentDate,
    weekDay,
    startTime,
    endTime,
    clientMessage: message,
    status: "confirmed",
    statusHistory: [statusHistoryItem("confirmed", req.user._id, "Appointment booked")]
  });

  res.status(201).json({ success: true, message: "Appointment booked successfully", data: appointment });
});

export const getAppointmentClient = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = 10;
  const skip = (page - 1) * limit;

  const [appointments, totalAppointments] = await Promise.all([
    Appointment.find({ clientId: req.user._id })
      .sort({ date: -1, startTime: -1 })
      .skip(skip)
      .limit(limit)
      .populate({ path: "doctorId", populate: { path: "userId", select: "username profileImg" } }),
    Appointment.countDocuments({ clientId: req.user._id })
  ]);

  res.status(200).json({
    success: true,
    message: "Appointments fetched successfully",
    data: appointments,
    totalAppointments,
    totalPages: Math.ceil(totalAppointments / limit)
  });
});

export const getAppointmentDoctor = asyncHandler(async (req, res) => {
  const page = req.query.page || 1;
  const limit = 10;
  const skip = (page - 1) * limit;
  const doctor = await Doctor.findOne({ userId: req.user._id });

  if (!doctor) throw new AppError("Doctor not found", 404);

  const [appointments, totalAppointments] = await Promise.all([
    Appointment.find({ doctorId: doctor._id })
      .sort({ date: -1, startTime: -1 })
      .skip(skip)
      .limit(limit)
      .populate("clientId", "username email profileImg"),
    Appointment.countDocuments({ doctorId: doctor._id })
  ]);

  res.status(200).json({
    success: true,
    message: "Appointments fetched successfully",
    data: appointments,
    totalAppointments,
    totalPages: Math.ceil(totalAppointments / limit)
  });
});

export const appointmentCancelDoctor = asyncHandler(async (req, res) => {
  const { appointmentsIds, doctorMessage } = req.body;
  const trimmedDoctorMessage = doctorMessage.trim();
  const doctor = await Doctor.findOne({ userId: req.user._id });

  if (!doctor) throw new AppError("Doctor not found", 404);

  const result = await Appointment.updateMany(
    { _id: { $in: appointmentsIds }, doctorId: doctor._id, status: { $in: ACTIVE_STATUSES } },
    {
      $set: { status: "doctor_cancelled", doctorMessage: trimmedDoctorMessage },
      $push: { statusHistory: statusHistoryItem("doctor_cancelled", req.user._id, trimmedDoctorMessage) }
    }
  );

  res.status(200).json({ success: true, message: "Appointments cancelled successfully", modifiedCount: result.modifiedCount });
});

export const appointmentCancelClient = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findOne({ _id: req.params.id, clientId: req.user._id });

  if (!appointment) throw new AppError("Appointment not found", 404);
  if (!ACTIVE_STATUSES.includes(appointment.status)) throw new AppError("Only active appointments can be cancelled", 400);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const appointmentDate = new Date(appointment.date);
  appointmentDate.setHours(0, 0, 0, 0);

  const diffInDays = Math.floor((appointmentDate - today) / (1000 * 60 * 60 * 24));
  if (diffInDays < 1) {
    throw new AppError("Appointment can only be cancelled at least 1 day before the appointment date", 400);
  }

  appointment.status = "client_cancelled";
  appointment.statusHistory.push(statusHistoryItem("client_cancelled", req.user._id, "Cancelled by patient"));
  await appointment.save();

  res.status(200).json({ success: true, message: "Appointment cancelled successfully", data: appointment });
});

export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, message = "" } = req.body;
  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) throw new AppError("Appointment not found", 404);

  if (req.user.role === "DOCTOR") {
    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor || doctor._id.toString() !== appointment.doctorId.toString()) {
      throw new AppError("You can update only your own appointments", 403);
    }
  }

  if (!ACTIVE_STATUSES.includes(appointment.status)) {
    throw new AppError("Only active appointments can be updated", 400);
  }

  if (status === "completed") {
    const now = new Date();
    const appointmentDate = new Date(appointment.date);
    const [hours, minutes] = appointment.endTime.split(':').map(Number);
    appointmentDate.setHours(hours, minutes, 0, 0);

    if (now < appointmentDate) {
      throw new AppError("Appointment cannot be completed before its end time", 400);
    }
  }

  appointment.status = status;
  appointment.statusHistory.push(statusHistoryItem(status, req.user._id, message));
  await appointment.save();

  res.status(200).json({ success: true, message: "Appointment status updated", data: appointment });
});

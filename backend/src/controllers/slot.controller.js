import mongoose from "mongoose";
import { Schedule } from "../models/schedule.model.js";
import { convertToMinutes, convertToTime } from "../utils/timeCovert.js";
import { Appointment } from "../models/appointment.model.js";

export const getAvailableSlots = async (req, res) => {
    try {
        const doctorId = req.params.id;
        const date = req.query.date || req.body?.date;
        
        if (!doctorId) {
            return res.status(400).json({ success: false, message: "Resource Id parameter is required" })
        }

        if (!mongoose.Types.ObjectId.isValid(doctorId)) {
            return res.status(400).json({ success: false, message: "Invalid ID format. Must be a 24-character hex string." });
        }

        if (!date) {
            return res.status(400).json({
                success: false,
                message: "Date is required"
            });
        }

        const appointmentDate = new Date(date);

        if (isNaN(appointmentDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid date"
            });
        }

        const schedule = await Schedule.findOne({ doctorId });

        if (!schedule) {
            return res.status(404).json({ success: false, message: "Schedule not found" });
        }

        const doctor = await mongoose.model("Doctor").findOne({ _id: doctorId, approvalStatus: "approved", isBlocked: false });
        if (!doctor) {
            return res.status(403).json({ success: false, message: "Doctor is not available for booking" });
        }

        const today = appointmentDate.toLocaleDateString('en-US', { weekday: 'long' });
        // console.log(today)

        if (!schedule.availableDays.includes(today)) {
            return res.status(200).json({ success: false, message: "Available slots fetched successfully", availableSlots: [], holiday: true});
        }

        const slots = [];

        const startTime = convertToMinutes(schedule.startTime);

        const endTime = convertToMinutes(schedule.endTime);

        const hasBreak = schedule.breakStartTime && schedule.breakEndTime;
        const breakStartTime = hasBreak ? convertToMinutes(schedule.breakStartTime) : null;
        const breakEndTime = hasBreak ? convertToMinutes(schedule.breakEndTime) : null;

        let currentTime = startTime;

        while (currentTime + schedule.duration <= endTime) {
            const startSlot = currentTime;
            const endSlot = currentTime + schedule.duration;

            const condBreak = hasBreak && startSlot < breakEndTime && endSlot > breakStartTime;
            // console.log("cond: ", condBreak, "  :  ", currentTime, " T: ", convertToTime(currentTime))
            if (!condBreak) {
                slots.push({
                    startTime: convertToTime(startSlot),
                    endTime: convertToTime(endSlot)
                });
            }

            currentTime = endSlot + schedule.interval;
        }

        // Normalize to day boundaries to avoid timezone/time-component mismatches.
        const dayStart = new Date(appointmentDate);
        dayStart.setHours(0, 0, 0, 0);
        const dayEnd = new Date(appointmentDate);
        dayEnd.setHours(23, 59, 59, 999);

        const bookedAppointments = await Appointment.find({
            doctorId,
            date: { $gte: dayStart, $lte: dayEnd },
            status: { $in: ["requested", "confirmed"] }
        });

        const availableSlot = slots.map((slot) => {

            let booked = bookedAppointments.some(
                (app) => app.startTime === slot.startTime && app.endTime === slot.endTime
            );

            return { ...slot, available: !booked }
        });

        return res.status(200).json({ success: true, message: "Available slots fetched successfully", availableSlots: availableSlot });
    } catch (error) {
        return res.status(500).json({ success: false, message: "something want wrong" });
    }
}

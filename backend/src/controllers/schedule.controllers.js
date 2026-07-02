import { Appointment } from "../models/appointment.model.js";
import { Doctor } from "../models/doctor.model.js";
import { Schedule } from "../models/schedule.model.js";

export const createSchedule = async (req, res) => {
    try {
        const id = req.user._id;
        const { startTime, endTime, duration, interval, breakStartTime, breakEndTime, availableDays } = req.body;
        console.log(availableDays)
        if (!startTime || !endTime || !duration || !interval) {
            return res.status(400).json({ success: false, message: "startTime, endTime, duration and interval are required" });
        }

        // HH:MM format validation
        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

        if (!timeRegex.test(startTime)) {
            return res.status(400).json({
                success: false,
                message: "Invalid startTime format. Use HH:MM"
            });
        }

        if (!timeRegex.test(endTime)) {
            return res.status(400).json({
                success: false,
                message: "Invalid endTime format. Use HH:MM"
            });
        }

        if (typeof duration !== "number" || duration <= 0) {
            return res.status(400).json({
                success: false,
                message: "Duration must be a positive number"
            });
        }

        if (typeof interval !== "number" || interval < 0) {
            return res.status(400).json({
                success: false,
                message: "Interval must be 0 or greater"
            });
        }

        // Validate working hours
        if (startTime >= endTime) {
            return res.status(400).json({
                success: false,
                message: "endTime must be greater than startTime"
            });
        }

        const possiableDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

        if (!Array.isArray(availableDays) || !availableDays.every((day) => possiableDays.includes(day))) {
            return res.status(400).json({ message: "Available days must contain valid week days name" })
        }

        // Break validation
        if (
            (breakStartTime && !breakEndTime) ||
            (!breakStartTime && breakEndTime)
        ) {
            return res.status(400).json({
                success: false,
                message: "Both breakStartTime and breakEndTime are required"
            });
        }

        if (breakStartTime && breakEndTime) {

            if (!timeRegex.test(breakStartTime)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid breakStartTime format"
                });
            }

            if (!timeRegex.test(breakEndTime)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid breakEndTime format"
                });
            }

            if (breakStartTime >= breakEndTime) {
                return res.status(400).json({
                    success: false,
                    message: "breakEndTime must be greater than breakStartTime"
                });
            }

            if (
                breakStartTime < startTime ||
                breakEndTime > endTime
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Break time must be within doctor's working hours"
                });
            }
        }

        const doctor = await Doctor.findOne({ userId: id });

        if (!doctor) {
            return res.status(404).json({ success: false, message: "doctor not found" });
        }
        if (doctor.approvalStatus !== "approved" || doctor.isBlocked) {
            return res.status(403).json({ success: false, message: "Doctor must be approved and active before managing a schedule" });
        }

        const scheduleExists = await Schedule.findOne({ doctorId: doctor._id });

        if (scheduleExists) {
            return res.status(409).json({ success: false, message: "Schedule already exists" });
        }

        const schedule = await Schedule.create({ doctorId: doctor._id, startTime, endTime, duration, interval, breakStartTime, breakEndTime, availableDays });

        doctor.scheduleCreated = true;
        doctor.save();

        return res.status(201).json({ success: true, message: "Schedule created successfully", data: schedule });
    } catch (error) {
        console.log(error)
        return res.status(500).json({ success: false, message: "something want wrong" });
    }
}

export const getSchedule = async (req, res) => {
    try {
        const doctor = await Doctor.findOne({ userId: req.user._id });

        if (!doctor) {
            return res.status(404).json({ success: false, message: "doctor not found" });
        }

        const schedule = await Schedule.findOne({ doctorId: doctor._id });

        if (!schedule) {
            return res.status(404).json({ success: false, message: "Schedule not found" });
        }

        return res.status(200).json({ success: true, message: "Schedule fetched successfully", data: schedule })
    } catch (error) {
        return res.status(500).json({ success: false, message: "something want wrong" });
    }
}
export const updateSchedule = async (req, res) => {
    try {
        const { startTime, endTime, availableDays } = req.body;

        const doctor = await Doctor.findOne({
            userId: req.user._id
        });

        if (!doctor) {
            return res.status(404).json({ success: false, message: "Doctor not found"});
        }

        const data = {};
        const appointmentMap = new Map();

        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

        // START TIME
        if (startTime !== undefined) {
            if (!timeRegex.test(startTime)) {
                return res.status(400).json({ success: false, message: "Invalid startTime format"});
            }

            data.startTime = startTime;

            const appointments = await Appointment.find({
                doctorId: doctor._id,
                status: { $in: ["requested", "confirmed"] },
                startTime: { $lt: startTime }
            });

            appointments.forEach(app => {
                appointmentMap.set(app._id.toString(), app);
            });
        }

        // END TIME
        if (endTime !== undefined) {
            if (!timeRegex.test(endTime)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid endTime format"
                });
            }

            data.endTime = endTime;

            const appointments = await Appointment.find({
                doctorId: doctor._id,
                status: { $in: ["requested", "confirmed"] },
                endTime: { $gt: endTime }
            });

            appointments.forEach(app => {
                appointmentMap.set(app._id.toString(), app);
            });
        }

        const possibleDays = [ "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

        if (availableDays !== undefined) {
            if ( !Array.isArray(availableDays) || !availableDays.every(day => possibleDays.includes(day))) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid availableDays"
                });
            }

            data.availableDays = availableDays;

            const appointments = await Appointment.find({
                doctorId: doctor._id,
                status: { $in: ["requested", "confirmed"] },
                weekDay: { $nin: availableDays }
            });

            appointments.forEach(app => {
                appointmentMap.set(app._id.toString(), app);
            });
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({ success: false, message: "At least one field is required" });
        }

        const appointmentsExists = [...appointmentMap.values()];

        if (appointmentsExists.length > 0) {
            return res.status(409).json({ success: false, hasConflicts: true, totalAppointments: appointmentsExists.length, appointments: appointmentsExists });
        }

        const schedule = await Schedule.findOneAndUpdate(
            { doctorId: doctor._id },
            {
                $set: data
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!schedule) {
            return res.status(404).json({ success: false, message: "Schedule not found" });
        }

        return res.status(200).json({ success: true,  message: "Schedule updated successfully", data: schedule});
    } catch (error) {
        console.log(error);

        return res.status(500).json({ success: false, message: "Something went wrong"});
    }
};

export const forceUpdateSchedule = async (req, res) => {
    try {
        const { startTime, endTime, availableDays } = req.body;

        const doctor = await Doctor.findOne({
            userId: req.user._id
        });

        if (!doctor) {
            return res.status(404).json({ success: false, message: "Doctor not found" });
        }

        const data = {};
        const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;

        // START TIME
        if (startTime !== undefined) {

            if (!timeRegex.test(startTime)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid startTime format"
                });
            }

            data.startTime = startTime;
        }

        // END TIME
        if (endTime !== undefined) {

            if (!timeRegex.test(endTime)) {
                return res.status(400).json({ success: false, message: "Invalid endTime format" });
            }

            data.endTime = endTime;
        }

        const possibleDays = [ "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

        if (availableDays !== undefined) {

            if ( !Array.isArray(availableDays) || !availableDays.every(day => possibleDays.includes(day))) {
                return res.status(400).json({  success: false,  message: "Invalid availableDays" });
            }

            data.availableDays = availableDays;
        }

        if (Object.keys(data).length === 0) {
            return res.status(400).json({
                success: false,
                message: "At least one field is required"
            });
        }

        const schedule = await Schedule.findOneAndUpdate(
            { doctorId: doctor._id },
            {
                $set: data
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        );

        if (!schedule) {
            return res.status(404).json({ success: false, message: "Schedule not found" });
        }

        return res.status(200).json({ success: true,  message: "Schedule updated successfully", data: schedule});
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
}

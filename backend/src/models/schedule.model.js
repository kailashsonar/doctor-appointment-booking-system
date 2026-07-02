import mongoose, { Schema } from "mongoose";

const scheduleSchema = new Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
      unique: true
    },
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    },
    duration: {
      type: Number,
      required: true
    },
    interval: {
      type: Number,
      required: true
    },
    breakStartTime: {
      type: String,
      default: null
    },
    breakEndTime: {
      type: String,
      default: null
    },
    availableDays: {
      type: [String],
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      required: true
    }
  },
  {
    timestamps: true
  }
);

export const Schedule = mongoose.model("Schedule", scheduleSchema);

// {
//   "_id": "6857c4e5c8d9f12345678921",
//   "doctorId": "6857c4e5c8d9f12345678911",
//   "startTime": "09:00",
//   "endTime": "17:00",
//   "duration": 60,
//   "interval": 30,
//   "breakStartTime": "13:00",
//   "breakEndTime": "14:00",
//   "createdAt": "2026-06-22T10:00:00.000Z",
//   "updatedAt": "2026-06-22T10:00:00.000Z"
// }
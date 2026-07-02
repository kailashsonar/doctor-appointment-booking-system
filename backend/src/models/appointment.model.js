import mongoose, {Schema} from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true
    },
    clientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    date: {
      type: Date,
      required: true
    },
    weekDay: {
      type: String,
      required: true,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
    startTime: {
      type: String,
      required: true
    },
    endTime: {
      type: String,
      required: true
    },
    clientMessage: {
      type: String,
      required: true,
    },
    doctorMessage: {
      type: String,
      default: ""
    },
    status: {
      type: String,
      enum: ["requested", "confirmed", "completed", "doctor_cancelled", "client_cancelled"],
      default: "confirmed"
    },
    statusHistory: {
      type: [
        {
          status: String,
          changedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
          },
          message: {
            type: String,
            default: ""
          },
          changedAt: {
            type: Date,
            default: Date.now
          }
        }
      ],
      default: []
    }
  },
  {
    timestamps: true
  }
);

export const Appointment = mongoose.model("Appointment", appointmentSchema);

// {
//   "_id": "6857c4e5c8d9f12345678931",
//   "doctorId": "6857c4e5c8d9f12345678911",
//   "clientId": "6857c4e5c8d9f12345678902",
//   "date": "2026-06-25T00:00:00.000Z",
//   "startTime": "09:00",
//   "endTime": "10:00",
//   "status": "confirmed",
//   "createdAt": "2026-06-22T10:00:00.000Z",
//   "updatedAt": "2026-06-22T10:00:00.000Z"
// }

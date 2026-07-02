import mongoose, { Schema } from "mongoose";

const doctorSchema = new Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    specialization: {
      type: String,
      required: true
    },
    location: {
      type: String,
      required: true
    },
    scheduleCreated: {
      type: Boolean,
      default: false
    },
    approvalStatus: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending"
    },
    isBlocked: {
      type: Boolean,
      default: false
    },
    approvedAt: {
      type: Date,
      default: null
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true
  }
);

export const Doctor = mongoose.model("Doctor", doctorSchema);


// {
//   "_id": "6857c4e5c8d9f12345678911",
//   "userId": "6857c4e5c8d9f12345678901",
//   "specialization": "Cardiologist",
//   "location": "gujarat, surat",
//   "profileImgLink": "doctor-image.jpg",
//   "createdAt": "2026-06-22T10:00:00.000Z",
//   "updatedAt": "2026-06-22T10:00:00.000Z"
// }

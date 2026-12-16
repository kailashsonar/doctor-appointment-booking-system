import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";

import authRouter from "./routes/auth.routes.js";
import userRouter from "./routes/user.routes.js";
import doctorRouter from "./routes/doctor.routes.js";
import scheduleRouter from "./routes/schedule.routes.js";
import appointmentRouter from "./routes/appointment.routes.js";
import errorMiddleware from "./middlewares/error.middleware.js";
import slotsRouter from "./routes/slot.routes.js";
import adminRouter from "./routes/admin.routes.js";
 
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

const allowedOrigins = (
  process.env.CORS_ORIGINS || "http://localhost:5173"
)
  .split(",")
  .map((origin) => origin.trim());

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/user", userRouter);
app.use("/api/v1/doctor", doctorRouter);
app.use("/api/v1/schedule", scheduleRouter);
app.use("/api/v1/appointment", appointmentRouter);
app.use("/api/v1/available-slots", slotsRouter);
app.use("/api/v1/admin", adminRouter);

app.use(errorMiddleware);

export default app;

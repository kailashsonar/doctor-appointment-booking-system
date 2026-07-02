import { Router } from'express';
import jwtVerify from '../middlewares/jwt.middleware.js';
import authorizeRoles from '../middlewares/authorization.middleware.js';
import validate from '../middlewares/validate.middleware.js';
import { appointmentIdParamSchema, appointmentPageSchema, appointmentStatusSchema, createAppointmentSchema, doctorCancelSchema } from '../validations/appointment.validation.js';
import { appointmentCancelClient, appointmentCancelDoctor, createAppointment, getAppointmentClient, getAppointmentDoctor, updateAppointmentStatus } from '../controllers/appointment.controllers.js';

const router = new Router();

router.post("/", jwtVerify, authorizeRoles("CLIENT"), validate(createAppointmentSchema), createAppointment);

router.get("/client", jwtVerify, validate(appointmentPageSchema), getAppointmentClient);
router.get("/doctor", jwtVerify, authorizeRoles("DOCTOR"), validate(appointmentPageSchema), getAppointmentDoctor);

router.patch("/doctor/cancel",jwtVerify, authorizeRoles("DOCTOR"), validate(doctorCancelSchema), appointmentCancelDoctor);
router.patch("/:id/status", jwtVerify, authorizeRoles("DOCTOR", "ADMIN"), validate(appointmentStatusSchema), updateAppointmentStatus);

router.patch("/client/cancel/:id",jwtVerify, authorizeRoles("CLIENT"), validate(appointmentIdParamSchema), appointmentCancelClient);

export default router;

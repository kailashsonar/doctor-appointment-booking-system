import { Router } from "express";
import {
  approveDoctor,
  blockDoctor,
  deleteUser,
  getAnalytics,
  getAppointmentsForAdmin,
  getDoctorsForAdmin,
  getUsersForAdmin,
  rejectDoctor
} from "../controllers/admin.controllers.js";
import authorizeRoles from "../middlewares/authorization.middleware.js";
import jwtVerify from "../middlewares/jwt.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { adminIdParamSchema, adminListSchema, blockDoctorSchema } from "../validations/admin.validation.js";
import { emptyRequestSchema } from "../validations/common.validation.js";

const router = Router();

router.use(jwtVerify, authorizeRoles("ADMIN"));

router.get("/analytics", validate(emptyRequestSchema), getAnalytics);
router.get("/doctors", validate(adminListSchema), getDoctorsForAdmin);
router.patch("/doctors/:id/approve", validate(adminIdParamSchema), approveDoctor);
router.patch("/doctors/:id/reject", validate(adminIdParamSchema), rejectDoctor);
router.patch("/doctors/:id/block", validate(blockDoctorSchema), blockDoctor);
router.get("/appointments", validate(adminListSchema), getAppointmentsForAdmin);
router.get("/users", validate(adminListSchema), getUsersForAdmin);
router.delete("/users/:id", validate(adminIdParamSchema), deleteUser);

export default router;

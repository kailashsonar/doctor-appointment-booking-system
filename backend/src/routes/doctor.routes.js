import { Router } from "express";
import jwtVerify from "../middlewares/jwt.middleware.js";
import { getDoctor, getDoctors, getProfile } from "../controllers/doctor.controllers.js";
import authorizeRoles from "../middlewares/authorization.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { doctorIdSchema, doctorListSchema } from "../validations/doctor.validation.js";
import { emptyRequestSchema } from "../validations/common.validation.js";


const router = Router();

router.get("/", validate(doctorListSchema), getDoctors);
router.get("/profile", jwtVerify, authorizeRoles("DOCTOR"), validate(emptyRequestSchema), getProfile);
router.get("/:id", validate(doctorIdSchema), getDoctor);

export default router;

import { Router } from "express";
import jwtVerify from "../middlewares/jwt.middleware.js";
import { createSchedule, forceUpdateSchedule, getSchedule, updateSchedule } from "../controllers/schedule.controllers.js";
import authorizeRoles from "../middlewares/authorization.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { createScheduleSchema, updateScheduleSchema } from "../validations/schedule.validation.js";
import { emptyRequestSchema } from "../validations/common.validation.js";

const router = Router();

router.post("/", jwtVerify, authorizeRoles("DOCTOR"), validate(createScheduleSchema), createSchedule);
router.get("/", jwtVerify, authorizeRoles("DOCTOR"), validate(emptyRequestSchema), getSchedule);

router.patch("/", jwtVerify, authorizeRoles("DOCTOR"), validate(updateScheduleSchema), updateSchedule);

router.patch("/force", jwtVerify, authorizeRoles("DOCTOR"), validate(updateScheduleSchema), forceUpdateSchedule)

export default router;

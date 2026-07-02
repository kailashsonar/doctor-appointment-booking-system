import { Router } from "express";
import { login, logout, registerAdmin, registerDoctor, registerUser } from "../controllers/auth.controllers.js";
import jwtVerify from "../middlewares/jwt.middleware.js";
import uploadMemory from "../middlewares/upload.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { loginSchema, registerAdminSchema, registerDoctorSchema, registerUserSchema } from "../validations/auth.validation.js";
import { emptyRequestSchema } from "../validations/common.validation.js";


const router = Router();

router.post("/register", uploadMemory.single("profile"), validate(registerUserSchema), registerUser);

router.post("/register/doctor", uploadMemory.single("profile"), validate(registerDoctorSchema), registerDoctor);

router.post("/register/admin", validate(registerAdminSchema), registerAdmin);

router.post("/login", validate(loginSchema), login);

router.post("/logout", jwtVerify, validate(emptyRequestSchema), logout);


export default router;

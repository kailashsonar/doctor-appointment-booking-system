import { Router } from "express";
import { getUser, updateProfileImg } from "../controllers/user.controllers.js";
import jwtVerify from "../middlewares/jwt.middleware.js";
import uploadMemory from "../middlewares/upload.middleware.js";
import validate from "../middlewares/validate.middleware.js";
import { emptyRequestSchema } from "../validations/common.validation.js";
import { updateProfileImageSchema } from "../validations/user.validation.js";


const router = Router();

router.get("/me", jwtVerify, validate(emptyRequestSchema), getUser);

router.patch("/profile", jwtVerify, uploadMemory.single("profile"), validate(updateProfileImageSchema), updateProfileImg);

export default router;

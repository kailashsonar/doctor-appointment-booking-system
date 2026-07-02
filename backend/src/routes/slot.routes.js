import { Router } from "express";
import { getAvailableSlots } from "../controllers/slot.controller.js";
import validate from "../middlewares/validate.middleware.js";
import { availableSlotSchema } from "../validations/slot.validation.js";

const router = Router();

router.get("/:id", validate(availableSlotSchema), getAvailableSlots);

export default router;

import { Router } from "express";
import { deliverySlotsController } from "./delivary-slots.controller";


const router = Router();

// Create delivery slots (Admin only)
router.post(
  "/",deliverySlotsController.createDeliverySlots,
);

// Get available delivery slots
router.get("/", deliverySlotsController.getAvailableDeliverySlots);

export const deliverySlotsRoutes = router;

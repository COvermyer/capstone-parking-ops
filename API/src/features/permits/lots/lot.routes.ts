
/**
 * Author: Caleb Overmyer
 * Filename: lot.routes.ts
 * Created: 2026-12-26
 */

import { Router } from "express";

import * as lotController from "./lot.controller";
import { requireAuthentication } from "../../../middleware/request-auth.middleware";

const router = Router();

// Create a parking lot (ADMIN / SYSADMIN only)
router.post(
    "/",
    requireAuthentication,
    lotController.createLot
);

// Retrieve all parking lots
router.get(
    "/",
    requireAuthentication,
    lotController.getAllLots
);

// Retrieve a parking lot by ID
router.get(
    "/:lot_id",
    requireAuthentication,
    lotController.getLotById
);

// Update a parking lot (ADMIN / SYSADMIN only)
router.patch(
    "/:lot_id",
    requireAuthentication,
    lotController.updateLot
);

// Delete a parking lot (ADMIN / SYSADMIN only)
router.delete(
    "/:lot_id",
    requireAuthentication,
    lotController.deleteLot
);

export default router;

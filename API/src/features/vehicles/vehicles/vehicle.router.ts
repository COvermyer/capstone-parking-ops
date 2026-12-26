
/**
 * Author: Caleb Overmyer
 * Filename: vehicle.router.ts
 * Created: 2026-12-26
 */

import { Router } from "express";
import * as vehicleController from "../vehicles/vehicle.controller";
import { requireAuthentication } from "../../../middleware/request-auth.middleware";

const router = Router();

// =============================
//              CREATE
// =============================

router.post(
    "/",
    requireAuthentication,
    vehicleController.createVehicle
);

// =============================
//              READ
// =============================

// Retrieve vehicles belonging to the authenticated user.
router.get(
    "/me",
    requireAuthentication,
    vehicleController.getMyVehicles
);

// Retrieve all vehicles.
router.get(
    "/",
    vehicleController.getAllVehicles
);

// Retrieve vehicles by user ID.
router.get(
    "/user/:user_id",
    vehicleController.getVehiclesByUserId
);

// Retrieve vehicles by license plate.
router.get(
    "/plate/:plate_number",
    vehicleController.getVehiclesByPlate
);

// Retrieve vehicles by VIN.
router.get(
    "/vin/:vin",
    vehicleController.getVehiclesByVin
);

// Retrieve a vehicle by ID.
router.get(
    "/:vehicle_id",
    vehicleController.getVehicleById
);

// =============================
//              UPDATE
// =============================

router.patch(
    "/:vehicle_id",
    requireAuthentication,
    vehicleController.updateVehicle
);

// =============================
//              DELETE
// =============================

router.delete(
    "/:vehicle_id",
    requireAuthentication,
    vehicleController.deleteVehicle
);

export default router;

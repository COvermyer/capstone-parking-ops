
/**
 * Author: Caleb Overmyer
 * Filename: vehicle.router.ts
 * Created: 2026-12-26
 */

import { Router } from "express";
import * as vehicleController from "../vehicles/vehicle.controller";
import { requireAuthentication } from "../../../middleware/request-auth.middleware";
import { requiredRoles } from '../../../middleware/authorization.middleware';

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
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    vehicleController.getAllVehicles
);

// Retrieve vehicles by user ID.
// Retrieve vehicles by user ID (ADMIN and SYSADMIN only).
router.get(
    "/user/:user_id",
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    vehicleController.getVehiclesByUserId
);

// Retrieve vehicles by license plate.
router.get(
    "/plate/:plate_number",
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    vehicleController.getVehiclesByPlate
);

// Retrieve vehicles by VIN.
router.get(
    "/vin/:vin",
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    vehicleController.getVehiclesByVin
);

// Retrieve a vehicle by ID.
router.get(
    "/:vehicle_id",
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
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

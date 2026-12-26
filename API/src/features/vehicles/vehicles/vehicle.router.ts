
/**
 * Author: Caleb Overmyer
 * Filename: vehicle.router.ts
 * Created: 2026-12-26
 */

import { Router } from "express";
import * as vehicleController from "../vehicles/vehicle.contoller";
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

router.get(
    "/",
    vehicleController.getAllVehicles
);

router.get(
    "/user/:user_id",
    vehicleController.getVehiclesByUserId
);

router.get(
    "/plate/:plate_number",
    vehicleController.getVehiclesByPlate
);

router.get(
    "/vin/:vin",
    vehicleController.getVehiclesByVin
);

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

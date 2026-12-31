
/**
 * Author: Caleb Overmyer
 * Filename: lookup.router.ts
 * Created: 2026-12-30
 *
 * Description:
 * Routes for retrieving lookup resources.
 */

import { Router } from "express";

import * as lookupController from "./lookup.controller";

import { requireAuthentication } from "../../middleware/request-auth.middleware";

const router = Router();

// All lookup endpoints require authentication.
router.use(requireAuthentication);

// Retrieve all lookup categories.
router.get("/", lookupController.getAllLookups);

// Individual lookup categories.
router.get("/roles", lookupController.getUserRoles);
router.get("/states", lookupController.getStates);
router.get("/colors", lookupController.getColors);
router.get("/vehicle-makes", lookupController.getVehicleMakes);

router.get(
    "/citation-offenses",
    lookupController.getCitationOffenses
);

router.get(
    "/citation-statuses",
    lookupController.getCitationStatuses
);

router.get(
    "/appeal-statuses",
    lookupController.getAppealStatuses
);

router.get(
    "/permit-request-statuses",
    lookupController.getPermitRequestStatuses
);

router.get(
    "/permit-statuses",
    lookupController.getPermitStatuses
);

export default router;


/**
 * Author: Caleb Overmyer
 * Filename: citation.router.ts
 * Created: 2026-12-26
 */

import { Router } from "express";

import * as citationController from "./citation.controller";

import { requireAuthentication } from "../../../middleware/request-auth.middleware";
import { requiredRoles } from "../../../middleware/authorization.middleware";

const router = Router();


// =============================
//              CREATE
// =============================

router.post(
    "/",
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    citationController.createCitation
);


// =============================
//              READ
// =============================

router.get(
    "/",
    citationController.getAllCitations
);

router.get(
    "/user/:user_id",
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    citationController.getCitationsByUserId
);

router.get(
    "/vehicle/:vehicle_id",
    citationController.getCitationsByVehicleId
);

router.get(
    "/me",
    requireAuthentication,
    citationController.getMyCitations
);

router.get(
    "/:citation_id",
    citationController.getCitationById
);


// =============================
//       OFFENSE MANAGEMENT
// =============================

router.post(
    "/:citation_id/offenses",
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    citationController.addCitationOffense
);

router.delete(
    "/:citation_id/offenses/:offense_id",
    requireAuthentication,
    requiredRoles("ADMIN", "SYSADMIN"),
    citationController.removeCitationOffense
);


// =============================
//             UPDATE
// =============================

router.patch(
    "/:citation_id",
    requireAuthentication,
    citationController.updateCitation
);


// =============================
//             DELETE
// =============================

router.delete(
    "/:citation_id",
    requireAuthentication,
    citationController.deleteCitation
);


export default router;

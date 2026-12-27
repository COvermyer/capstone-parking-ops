
/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.routes.ts
 * Created: 2026-12-26
 */

import { Router } from "express";

import * as permitAssignmentController from "./permit-assignment.controller";
import { requireAuthentication } from "../../../middleware/request-auth.middleware";

const router = Router();

// Directly issue a permit (ADMIN / SYSADMIN only)
router.post(
    "/",
    requireAuthentication,
    permitAssignmentController.issuePermitAssignment
);

// Get all permit assignments (ADMIN / SYSADMIN only)
router.get(
    "/",
    requireAuthentication,
    permitAssignmentController.getAllPermitAssignments
);

// Get permit assignments belonging to the authenticated user
router.get(
    "/me",
    requireAuthentication,
    permitAssignmentController.getMyPermitAssignments
);

// Get permit assignments belonging to a specific user
router.get(
    "/user/:user_id",
    requireAuthentication,
    permitAssignmentController.getPermitAssignmentsByUserId
);

// Get a permit assignment by ID (ADMIN / SYSADMIN only)
router.get(
    "/:permit_id",
    requireAuthentication,
    permitAssignmentController.getPermitAssignmentById
);

export default router;

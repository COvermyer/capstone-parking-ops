
/**
 * Author: Caleb Overmyer
 * Filename: permit-request.routes.ts
 * Created: 2026-12-26
 */

import { Router } from "express";
import * as permitRequestController from "./permit-request.controller";
import { requireAuthentication } from "../../../middleware/request-auth.middleware";

const router = Router();

// Create a permit request
router.post(
    "/",
    requireAuthentication,
    permitRequestController.createPermitRequest
);

// Get permit requests belonging to the authenticated user
router.get(
    "/my-requests",
    requireAuthentication,
    permitRequestController.getMyPermitRequests
);

// Get all permit requests (ADMIN / SYSADMIN only)
router.get(
    "/",
    requireAuthentication,
    permitRequestController.getAllPermitRequests
);

router.get(
    "/me",
    requireAuthentication,
    permitRequestController.getMyPermitRequests
);

// Approve a pending permit request (ADMIN / SYSADMIN only)
router.patch(
    "/:request_id/approve",
    requireAuthentication,
    permitRequestController.approvePermitRequest
);

// Deny a pending permit request (ADMIN / SYSADMIN only)
router.patch(
    "/:request_id/deny",
    requireAuthentication,
    permitRequestController.denyPermitRequest
);

// Withdraw an owned pending permit request
router.patch(
    "/:request_id/withdraw",
    requireAuthentication,
    permitRequestController.withdrawPermitRequest
);

// Get a permit request by ID
router.get(
    "/:request_id",
    requireAuthentication,
    permitRequestController.getPermitRequestById
);

export default router;


/**
 * Author: Caleb Overmyer
 * Filename: permit-assignment.controller.ts
 * Created: 2026-12-26
 */

import { RequestHandler, Response } from "express";
import { AuthenticatedRequest } from "../../auth/authenticated-request";
import * as permitAssignmentService from "./permit-assignment.service";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";
import { IssuePermitAssignmentRequest } from "./permit-assignment.model";

/**
 * Parse and validate a permit ID from route parameters.
 */
const getPermitId = (value: string): number => {
    const permitId = Number(value);

    if (!Number.isInteger(permitId) || permitId <= 0) {
        throw new AppError("Invalid permit ID", HTTP_STATUS.BAD_REQUEST);
    }

    return permitId;
};

/**
 * Directly issue a permit to a user.
 * ADMIN / SYSADMIN only.
 */
export const issuePermitAssignment: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const request = req.body as IssuePermitAssignmentRequest;

        const permitAssignment =
            await permitAssignmentService.issuePermitAssignment(
                request,
                req.user!
            );

        res.status(HTTP_STATUS.CREATED).json({
            success: true,
            message: "Permit issued successfully",
            permitAssignment
        });
    }
);

/**
 * Get all permit assignments.
 * ADMIN / SYSADMIN only.
 */
export const getAllPermitAssignments: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const permitAssignments =
            await permitAssignmentService.getAllPermitAssignments(
                req.user!
            );

        res.json({
            success: true,
            permitAssignments
        });
    }
);

/**
 * Get a permit assignment by ID.
 * ADMIN / SYSADMIN only.
 */
export const getPermitAssignmentById: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const permitId = getPermitId(req.params.permit_id as string);

        const permitAssignment =
            await permitAssignmentService.getPermitAssignmentById(
                permitId,
                req.user!
            );

        res.json({
            success: true,
            permitAssignment
        });
    }
);

export const getMyPermitAssignments: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const assignments = await permitAssignmentService.getMyPermitAssignments(
            req.user
        );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            permit_assignments: assignments
        });
    }
);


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
        throw new AppError(
            "Invalid permit ID",
            HTTP_STATUS.BAD_REQUEST
        );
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
 *
 * Returns an empty array when no assignments exist.
 */
export const getAllPermitAssignments: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const permitAssignments =
            await permitAssignmentService.getAllPermitAssignments(
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            permitAssignments: permitAssignments ?? []
        });
    }
);

/**
 * Get permit assignments belonging to the authenticated user.
 *
 * Returns an empty array when the user has no assignments.
 */
export const getMyPermitAssignments: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const permitAssignments =
            await permitAssignmentService.getMyPermitAssignments(
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            permitAssignments: permitAssignments ?? []
        });
    }
);

/**
 * Get a permit assignment by ID.
 * ADMIN / SYSADMIN only.
 *
 * Returns 404 when the requested assignment does not exist.
 */
export const getPermitAssignmentById: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const permitId = getPermitId(
            req.params.permit_id as string
        );

        const permitAssignment =
            await permitAssignmentService.getPermitAssignmentById(
                permitId,
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            permitAssignment
        });
    }
);

/**
 * Get permit assignments belonging to a specific user.
 *
 * Users may retrieve their own assignments.
 * ADMIN / SYSADMIN may retrieve any user's assignments.
 */
export const getPermitAssignmentsByUserId: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const userId = Number(req.params.user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            throw new AppError(
                "Invalid user ID.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const permitAssignments =
            await permitAssignmentService.getPermitAssignmentsByUserId(
                userId,
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            permitAssignments
        });
    }
);

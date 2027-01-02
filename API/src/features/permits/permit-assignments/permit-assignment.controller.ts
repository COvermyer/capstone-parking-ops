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
import {
    IssuePermitAssignmentRequest,
    UpdatePermitAssignmentRequest,
    PermitAssignmentPaginationRequest
} from "./permit-assignment.model";

/**
 * Parse and validate a permit ID from route parameters.
 */
const getPermitId = (value: string): number => {
    const permitId = Number(value);

    if (!Number.isInteger(permitId) || permitId <= 0) {
        throw new AppError(
            "Invalid permit ID.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return permitId;
};

/**
 * Parse an optional string query parameter.
 */
const getQueryString = (
    value: unknown,
    fieldName: string
): string | undefined => {
    if (value === undefined) {
        return undefined;
    }

    if (typeof value !== "string") {
        throw new AppError(
            `Invalid ${fieldName} parameter.`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return value.trim();
};

/**
 * Parse an optional positive integer query parameter.
 */
const getQueryInteger = (
    value: unknown,
    fieldName: string
): number | undefined => {
    if (value === undefined) {
        return undefined;
    }

    if (
        typeof value !== "string" ||
        !/^\d+$/.test(value)
    ) {
        throw new AppError(
            `Invalid ${fieldName} parameter.`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const parsedValue = Number(value);

    if (
        !Number.isSafeInteger(parsedValue) ||
        parsedValue < 1
    ) {
        throw new AppError(
            `Invalid ${fieldName} parameter.`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return parsedValue;
};


// =============================
//              CREATE
// =============================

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
            message: "Permit issued successfully.",
            permitAssignment
        });
    }
);


// =============================
//              READ
// =============================

/**
 * Search permit assignments with pagination.
 *
 * ADMIN / SYSADMIN can search all assignments.
 * Regular users can only search their own assignments.
 */
export const getAllPermitAssignments: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const allowedParameters = [
            "page",
            "pageSize",
            "search",
            "barcode",
            "permit_id",
            "user_id",
            "vehicle_id",
            "lot_id",
            "permit_status_code",
            "expiration_date"
        ];

        const unsupportedParameters = Object.keys(req.query).filter(
            parameter => !allowedParameters.includes(parameter)
        );

        if (unsupportedParameters.length > 0) {
            throw new AppError(
                `Unsupported search parameter: ${unsupportedParameters[0]}.`,
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const searchRequest: PermitAssignmentPaginationRequest = {
            page: getQueryInteger(req.query.page, "page"),
            pageSize: getQueryInteger(req.query.pageSize, "pageSize"),
            search: getQueryString(req.query.search, "search"),
            barcode: getQueryString(req.query.barcode, "barcode"),
            permit_id: getQueryInteger(req.query.permit_id, "permit_id"),
            user_id: getQueryInteger(req.query.user_id, "user_id"),
            vehicle_id: getQueryInteger(req.query.vehicle_id, "vehicle_id"),
            lot_id: getQueryInteger(req.query.lot_id, "lot_id"),
            permit_status_code: getQueryInteger(
                req.query.permit_status_code,
                "permit_status_code"
            ),
            expiration_date: getQueryString(
                req.query.expiration_date,
                "expiration_date"
            )
        };

        const result =
            await permitAssignmentService.searchPermitAssignments(
                searchRequest,
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            ...result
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


// =============================
//              UPDATE
// =============================

/**
 * Update a permit assignment.
 * ADMIN / SYSADMIN only.
 */
export const updatePermitAssignment: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const permitId = getPermitId(
            req.params.permit_id as string
        );

        if (
            req.body === null ||
            typeof req.body !== "object" ||
            Array.isArray(req.body)
        ) {
            throw new AppError(
                "A valid update request body is required.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const request: UpdatePermitAssignmentRequest = {
            ...req.body,
            permit_id: permitId
        };

        const permitAssignment =
            await permitAssignmentService.updatePermitAssignment(
                request,
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            message: "Permit assignment updated successfully.",
            permitAssignment
        });
    }
);

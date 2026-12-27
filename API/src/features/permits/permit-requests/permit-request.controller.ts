
/**
 * Author: Caleb Overmyer
 * Filename: permit-request.controller.ts
 * Created: 2026-12-26
 */

import { RequestHandler, Response } from "express";
import { AuthenticatedRequest } from "../../auth/authenticated-request";
import * as permitRequestService from "./permit-request.service";
import { asyncHandler } from "../../../middleware/async-handler.middleware";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";
import { CreatePermitRequestRequest } from "./permit-request.model";

/**
 * Parse and validate a permit request ID from route parameters.
 */
const getRequestId = (value: string): number => {
    const requestId = Number(value);

    if (!Number.isInteger(requestId) || requestId <= 0) {
        throw new AppError("Invalid permit request ID", HTTP_STATUS.BAD_REQUEST);
    }

    return requestId;
};

/**
 * Create a permit request for the authenticated user.
 */
export const createPermitRequest: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const request = req.body as CreatePermitRequestRequest;

        const permitRequest = await permitRequestService.createPermitRequest(
            request,
            req.user!.user_id
        );

        res.status(HTTP_STATUS.CREATED).json({
            success: true,
            message: "Permit request created successfully",
            permitRequest
        });
    }
);

/**
 * Get all permit requests.
 * The service restricts this operation to administrators.
 */
export const getAllPermitRequests: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const permitRequests = await permitRequestService.getAllPermitRequests(
            req.user!
        );

        res.json({
            success: true,
            permitRequests
        });
    }
);

/**
 * Get a permit request by ID.
 * The service verifies that the user owns the request or is an administrator.
 */
export const getPermitRequestById: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const requestId = getRequestId(req.params.request_id as string);

        const permitRequest = await permitRequestService.getPermitRequestById(
            requestId,
            req.user!
        );

        res.json({
            success: true,
            permitRequest
        });
    }
);

/**
 * Get permit requests belonging to the authenticated user.
 */
export const getMyPermitRequests: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const permitRequests = await permitRequestService.getPermitRequestsByUserId(
            req.user!.user_id,
            req.user!
        );

        res.json({
            success: true,
            permitRequests
        });
    }
);

/**
 * Approve a pending permit request and create its permit assignment.
 * The service handles the transaction and administrator authorization.
 */
export const approvePermitRequest: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const requestId = getRequestId(req.params.request_id as string);

        const expirationDate: string | null | undefined =
            req.body?.expiration_date;

        const result = await permitRequestService.approvePermitRequest(
            requestId,
            req.user!,
            expirationDate
        );

        res.json({
            success: true,
            message: "Permit request approved successfully",
            ...result
        });
    }
);

/**
 * Deny a pending permit request.
 */
export const denyPermitRequest: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const requestId = getRequestId(req.params.request_id as string);

        const permitRequest = await permitRequestService.denyPermitRequest(
            requestId,
            req.user!
        );

        res.json({
            success: true,
            message: "Permit request denied successfully",
            permitRequest
        });
    }
);

/**
 * Withdraw a pending permit request belonging to the authenticated user.
 */
export const withdrawPermitRequest: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const requestId = getRequestId(req.params.request_id as string);

        const permitRequest = await permitRequestService.withdrawPermitRequest(
            requestId,
            req.user!
        );

        res.json({
            success: true,
            message: "Permit request withdrawn successfully",
            permitRequest
        });
    }
);

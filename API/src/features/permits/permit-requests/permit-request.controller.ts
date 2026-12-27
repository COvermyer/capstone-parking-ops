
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
import { CreatePermitRequestRequest, PermitRequestPaginationRequest } from "./permit-request.model";


/**
 * Parse and validate a permit request ID from route parameters.
 */
const getRequestId = (value: string): number => {
    const requestId = Number(value);

    if (!Number.isInteger(requestId) || requestId <= 0) {
        throw new AppError(
            "Invalid permit request ID",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return requestId;
};


/**
 * Parse a string query parameter.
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
            `Invalid ${fieldName}.`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return value.trim();
};

/**
 * Parse a positive integer query parameter.
 */
const getQueryInteger = (
    value: unknown,
    fieldName: string
): number | undefined => {
    if (value === undefined) {
        return undefined;
    }

    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        throw new AppError(
            `Invalid ${fieldName}.`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const parsed = Number(value);

    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
        throw new AppError(
            `Invalid ${fieldName}.`,
            HTTP_STATUS.BAD_REQUEST
        );
    }

    return parsed;
};


/**
 * Create a permit request for the authenticated user.
 */
export const createPermitRequest: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const request = req.body as CreatePermitRequestRequest;

        const permitRequest = await permitRequestService.createPermitRequest(
            req.body,
            req.user!
        );

        res.status(HTTP_STATUS.CREATED).json({
            success: true,
            message: "Permit request created successfully",
            permitRequest
        });
    }
);


/**
 * Search permit requests with pagination.
 *
 * Regular users can search their own requests.
 * ADMIN / SYSADMIN can search all requests.
 */
export const getAllPermitRequests: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const allowedParameters = new Set([
            "page",
            "pageSize",
            "search",
            "request_id",
            "user_id",
            "vehicle_id",
            "lot_id",
            "permit_request_status_code",
            "request_date"
        ]);

        for (const parameter of Object.keys(req.query)) {
            if (!allowedParameters.has(parameter)) {
                throw new AppError(
                    `Unknown search parameter: ${parameter}.`,
                    HTTP_STATUS.BAD_REQUEST
                );
            }
        }

        const searchRequest: PermitRequestPaginationRequest = {
            page: getQueryInteger(req.query.page, "page"),
            pageSize: getQueryInteger(req.query.pageSize, "page size"),
            search: getQueryString(req.query.search, "search"),
            request_id: getQueryInteger(
                req.query.request_id,
                "request ID"
            ),
            user_id: getQueryInteger(
                req.query.user_id,
                "user ID"
            ),
            vehicle_id: getQueryInteger(
                req.query.vehicle_id,
                "vehicle ID"
            ),
            lot_id: getQueryInteger(
                req.query.lot_id,
                "lot ID"
            ),
            permit_request_status_code: getQueryInteger(
                req.query.permit_request_status_code,
                "permit request status code"
            ),
            request_date: getQueryString(
                req.query.request_date,
                "request date"
            )
        };

        const result = await permitRequestService.searchPermitRequests(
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
 * Get permit requests belonging to the authenticated user.
 *
 * Returns an empty array when the user has no requests.
 */
export const getMyPermitRequests: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const permitRequests =
            await permitRequestService.getPermitRequestsByUserId(
                req.user!.user_id,
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            permitRequests: permitRequests ?? []
        });
    }
);

/**
 * Get a permit request by ID.
 *
 * The service verifies ownership or administrator privileges.
 * Returns 404 when the requested record does not exist.
 */
export const getPermitRequestById: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const requestId = getRequestId(
            req.params.request_id as string
        );

        const permitRequest =
            await permitRequestService.getPermitRequestById(
                requestId,
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            permitRequest
        });
    }
);

/**
 * Get permit requests belonging to a specific user.
 * Users may retrieve their own requests.
 * ADMIN / SYSADMIN may retrieve any user's requests.
 */
export const getPermitRequestsByUserId: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const userId = Number(req.params.user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            throw new AppError(
                "Invalid user ID.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const permitRequests =
            await permitRequestService.getPermitRequestsByUserId(
                userId,
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            permitRequests
        });
    }
);

/**
 * Approve a pending permit request and create its permit assignment.
 * ADMIN / SYSADMIN only.
 */
export const approvePermitRequest: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const requestId = getRequestId(
            req.params.request_id as string
        );

        const expirationDate: string | null | undefined =
            req.body?.expiration_date;

        const result =
            await permitRequestService.approvePermitRequest(
                requestId,
                req.user!,
                expirationDate
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            message: "Permit request approved successfully",
            ...result
        });
    }
);

/**
 * Deny a pending permit request.
 * ADMIN / SYSADMIN only.
 */
export const denyPermitRequest: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const requestId = getRequestId(
            req.params.request_id as string
        );

        const permitRequest =
            await permitRequestService.denyPermitRequest(
                requestId,
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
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
        const requestId = getRequestId(
            req.params.request_id as string
        );

        const permitRequest =
            await permitRequestService.withdrawPermitRequest(
                requestId,
                req.user!
            );

        res.status(HTTP_STATUS.OK).json({
            success: true,
            message: "Permit request withdrawn successfully",
            permitRequest
        });
    }
);


/**
 * Author: Caleb Overmyer
 * Filename: user.controller.ts
 * Created: 07/10/2026
 * Last Updated: 12/27/2026
 */

import { RequestHandler, Response } from "express";
import { OkPacket } from "mysql";

import * as userService from "./user.service";

import { AuthenticatedRequest } from "../../auth/authenticated-request";

import { asyncHandler } from "../../../middleware/async-handler.middleware";

import { AppError } from "../../../common/errors/app.error";
import { HTTP_STATUS } from "../../../common/errors/error-codes";

import {
    UserResponse,
    UserSearchFilters
} from "./user.model";

// =============================
//             CREATE
// =============================

/**
 * POST /users
 *
 * Creates a user, credentials, and default role assignment.
 */
export const createUser: RequestHandler = asyncHandler(
    async (req, res) => {

        const result: OkPacket = await userService.createUser(
            req.body
        );

        return res.status(HTTP_STATUS.CREATED).json({
            success: true,
            message: "User created successfully.",
            user_id: result.insertId
        });
    }
);

// =============================
//              READ
// =============================


/**
 * GET /users
 *
 * Supports:
 * ?page=&pageSize=
 * ?search=
 * ?first_name=
 * ?last_name=
 * ?username=
 * ?email=
 * ?company_id=
 * ?role=
 *
 * Returns all users when no parameters are provided.
 */
export const getUsers: RequestHandler = asyncHandler(
    async (req, res) => {

        const {
            page,
            pageSize,
            search,
            first_name,
            last_name,
            username,
            email,
            company_id,
            role
        } = req.query;

        // Preserve existing username-only lookup behavior.
        if (
            username !== undefined &&
            Object.keys(req.query).length === 1
        ) {
            const user: UserResponse =
                await userService.getUserByUsername(
                    String(username)
                );

            return res.status(HTTP_STATUS.OK).json({
                success: true,
                user
            });
        }

        const filters: UserSearchFilters = {
            search: search !== undefined
                ? String(search)
                : undefined,

            first_name: first_name !== undefined
                ? String(first_name)
                : undefined,

            last_name: last_name !== undefined
                ? String(last_name)
                : undefined,

            username: username !== undefined
                ? String(username)
                : undefined,

            email: email !== undefined
                ? String(email)
                : undefined,

            company_id: company_id !== undefined
                ? Number(company_id)
                : undefined,

            role: role !== undefined
                ? String(role)
                : undefined
        };

        const hasFilters = Object.values(filters).some(
            value => value !== undefined
        );

        const hasPagination =
            page !== undefined ||
            pageSize !== undefined;

        // Retrieve all users if no filters or pagination exist.
        if (!hasFilters && !hasPagination) {

            const users: UserResponse[] =
                await userService.getAllUsers();

            return res.status(HTTP_STATUS.OK).json({
                success: true,
                users
            });
        }

        // Pagination defaults for filtered requests.
        const pageAsNumber = page === undefined
            ? 1
            : Number(page);

        const pageSizeAsNumber = pageSize === undefined
            ? 10
            : Number(pageSize);

        const result =
            await userService.searchUsers(
                pageAsNumber,
                pageSizeAsNumber,
                filters
            );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            ...result
        });
    }
);


/**
 * GET /users/me
 *
 * Retrieves the authenticated user's profile.
 */
export const getCurrentUser: RequestHandler = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {

        const userId = req.user?.user_id;

        if (!userId) {
            throw new AppError(
                "User ID not found in request.",
                HTTP_STATUS.UNAUTHORIZED
            );
        }

        const user: UserResponse =
            await userService.getUserById(userId);

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            user
        });
    }
);

/**
 * GET /users/:user_id
 *
 * Retrieves a user by ID.
 */
export const getUserById: RequestHandler = asyncHandler(
    async (req, res) => {

        const userId = Number(req.params.user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            throw new AppError(
                "Invalid user ID.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const user: UserResponse =
            await userService.getUserById(userId);

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            user
        });
    }
);

// =============================
//             UPDATE
// =============================

/**
 * PATCH /users/:user_id
 *
 * Updates a user's profile.
 */
export const updateUser: RequestHandler = asyncHandler(
    async (req, res) => {

        const userId = Number(req.params.user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            throw new AppError(
                "Invalid user ID.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const result: OkPacket = await userService.updateUser(
            userId,
            req.body
        );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            message: "User updated successfully.",
            affectedRows: result.affectedRows
        });
    }
);

// =============================
//             DELETE
// =============================

/**
 * DELETE /users/:user_id
 *
 * Deletes a user.
 */
export const deleteUser: RequestHandler = asyncHandler(
    async (req, res) => {

        const userId = Number(req.params.user_id);

        if (!Number.isInteger(userId) || userId <= 0) {
            throw new AppError(
                "Invalid user ID.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        const result: OkPacket = await userService.deleteUser(
            userId
        );

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            message: "User deleted successfully.",
            affectedRows: result.affectedRows
        });
    }
);

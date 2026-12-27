
/**
 * Author: Caleb Overmyer
 * Filename: user.controller.ts
 * Created: 07/10/2026
 * Last Updated: 12/27/2026
 */

import { RequestHandler, Response } from "express";
import { OkPacket } from "mysql";

import * as userService from "./user.service";

import { UserResponse } from "./user.model";
import { AuthenticatedRequest } from "../../auth/authenticated-request";

import { asyncHandler } from "../../../middleware/async-handler.middleware";

import { AppError } from "../../../common/errors/app.error";
import { HTTP_STATUS } from "../../../common/errors/error-codes";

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
 * ?username=
 *
 * Returns all users when no query parameters are provided.
 */
export const getUsers: RequestHandler = asyncHandler(
    async (req, res) => {

        const {
            page,
            pageSize,
            username
        } = req.query;

        // Retrieve paginated users.
        if (page !== undefined || pageSize !== undefined) {

            if (page === undefined || pageSize === undefined) {
                throw new AppError(
                    "Both page and pageSize are required for pagination.",
                    HTTP_STATUS.BAD_REQUEST
                );
            }

            const pageAsNumber = Number(page);
            const pageSizeAsNumber = Number(pageSize);

            const users: UserResponse[] =
                await userService.getUsersPaginated(
                    pageAsNumber,
                    pageSizeAsNumber
                );

            return res.status(HTTP_STATUS.OK).json({
                success: true,
                users
            });
        }

        // Retrieve a user by username.
        if (username !== undefined) {

            const user: UserResponse =
                await userService.getUserByUsername(
                    String(username)
                );

            return res.status(HTTP_STATUS.OK).json({
                success: true,
                user
            });
        }

        // Retrieve all users.
        const users: UserResponse[] =
            await userService.getAllUsers();

        return res.status(HTTP_STATUS.OK).json({
            success: true,
            users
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

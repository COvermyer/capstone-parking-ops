
import { Response } from "express";
import { AuthenticatedRequest } from "../../auth/authenticated-request";
import * as citationCommentService from "./citation-comment.service";
import * as citationService from "../citations/citation.service";
import * as authorizationService from "../../../services/authorization.service";
import { CreateCitationCommentRequest } from "./citation-comment.model";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";
import { asyncHandler } from "../../../middleware/async-handler.middleware";

export const createCitationComment = asyncHandler(
    async (req: AuthenticatedRequest, res: Response) => {
        const citationId = Number(req.params.citation_id);
        const { is_public, message } = req.body;

        if (!req.user) {
            throw new AppError(
                "Authentication is required.",
                HTTP_STATUS.UNAUTHORIZED
            );
        }

        if (!Number.isInteger(citationId) || citationId <= 0) {
            throw new AppError(
                "A valid citation ID is required.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        if (typeof is_public !== "boolean") {
            throw new AppError(
                "is_public must be a boolean value.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        if (typeof message !== "string" || !message.trim()) {
            throw new AppError(
                "A comment message is required.",
                HTTP_STATUS.BAD_REQUEST
            );
        }

        // Confirm that the citation exists.
        await citationService.getCitationById(citationId);

        // Private comments require an administrative role.
        if (!is_public) {
            const isAdmin = await authorizationService.hasRoles(
                req.user,
                ["ADMIN"]
            );

            if (!isAdmin) {
                throw new AppError(
                    "You do not have permission to create private comments.",
                    HTTP_STATUS.FORBIDDEN
                );
            }
        }

        const request: CreateCitationCommentRequest = {
            citation_id: citationId,
            is_public,
            message: message.trim()
        };

        const comment = await citationCommentService.createCitationComment(
            request
        );

        res.status(HTTP_STATUS.CREATED).json({
            success: true,
            message: "Citation comment created successfully.",
            comment
        });
    }
);

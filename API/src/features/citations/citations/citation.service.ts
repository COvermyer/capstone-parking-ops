
/**
 * Author: Caleb Overmyer
 * Filename: citation.service.ts
 * Created: 2026-12-26
 */

import {
    Citation,
    CreateCitationRequest
} from "./citation.model";
import * as citationDAO from "./citation.dao";
import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

// =============================
//              CREATE
// =============================

export const createCitation = async (
    citation: CreateCitationRequest
): Promise<Citation> => {
    const result = await citationDAO.createCitation(citation);

    if (!result.insertId) {
        throw new AppError(
            "Failed to create citation",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return getCitationById(result.insertId);
};

// =============================
//              READ
// =============================

export const getAllCitations = async (): Promise<Citation[]> => {
    const citations: Citation[] =
        await citationDAO.getAllCitations();

    if (citations.length === 0) {
        throw new AppError(
            "No citations found",
            HTTP_STATUS.NOT_FOUND
        );
    }

    return citations;
};

export const getCitationById = async (
    citation_id: number
): Promise<Citation> => {
    const citation: Citation | undefined =
        (await citationDAO.getCitationById(citation_id))[0];

    if (!citation) {
        throw new AppError(
            `Citation with ID ${citation_id} not found`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return citation;
};

export const getCitationsByUserId = async (
    user_id: number
): Promise<Citation[]> => {
    const citations: Citation[] =
        await citationDAO.getCitationsByUserId(user_id);

    if (citations.length === 0) {
        throw new AppError(
            `No citations found for user with ID ${user_id}`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return citations;
};

export const getCitationsByVehicleId = async (
    vehicle_id: number
): Promise<Citation[]> => {
    const citations: Citation[] =
        await citationDAO.getCitationsByVehicleId(vehicle_id);

    if (citations.length === 0) {
        throw new AppError(
            `No citations found for vehicle with ID ${vehicle_id}`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return citations;
};

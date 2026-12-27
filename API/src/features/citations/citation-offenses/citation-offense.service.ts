/**
 * Author: Caleb Overmyer
 * Filename: citation-offense.service.ts
 * Created: 2026-11-29
 */

import {
    createCitationOffense as createCitationOffenseDAO,
    getAllCitationOffenses as getAllCitationOffensesDAO,
    getCitationOffenseById as getCitationOffenseByIdDAO,
    getCitationOffensesByCitationId as getCitationOffensesByCitationIdDAO,
    updateCitationOffense as updateCitationOffenseDAO,
    deleteCitationOffense as deleteCitationOffenseDAO
} from "./citation-offense.dao";

import {
    CitationOffense,
    CreateCitationOffenseRequest
} from "./citation-offense.model";

import { HTTP_STATUS } from "../../../common/errors/error-codes";
import { AppError } from "../../../common/errors/app.error";

// =============================
//             CREATE
// =============================
export const createCitationOffense = async (
    citationOffense: CreateCitationOffenseRequest
): Promise<CitationOffense> => {

    const result = await createCitationOffenseDAO(citationOffense);

    if (!result.insertId) {
        throw new AppError(
            "Failed to create citation offense.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }

    return getCitationOffenseById(result.insertId);
};

// =============================
//              READ
// =============================
export const getAllCitationOffenses = async (): Promise<CitationOffense[]> => {

    return getAllCitationOffensesDAO();
};

export const getCitationOffenseById = async (
    offenseId: number
): Promise<CitationOffense> => {

    const results = await getCitationOffenseByIdDAO(offenseId);

    if (results.length === 0) {
        throw new AppError(
            `Citation offense with ID ${offenseId} was not found.`,
            HTTP_STATUS.NOT_FOUND
        );
    }

    return results[0];
};

export const getCitationOffensesByCitationId = async (
    citationId: number
): Promise<CitationOffense[]> => {

    return getCitationOffensesByCitationIdDAO(citationId);
};

// =============================
//             UPDATE
// =============================
export const updateCitationOffense = async (
    citationOffense: CitationOffense
): Promise<CitationOffense> => {

    const result = await updateCitationOffenseDAO(citationOffense);

    // If no rows were affected, verify whether the record exists.
    // MySQL can report zero affected rows when the submitted values
    // are identical to the existing values.
    if (result.affectedRows === 0) {
        return getCitationOffenseById(citationOffense.offense_id);
    }

    return getCitationOffenseById(citationOffense.offense_id);
};

// =============================
//             DELETE
// =============================
export const deleteCitationOffense = async (
    offenseId: number
): Promise<void> => {

    // Verify that the record exists before attempting deletion.
    await getCitationOffenseById(offenseId);

    const result = await deleteCitationOffenseDAO(offenseId);

    if (result.affectedRows === 0) {
        throw new AppError(
            `Failed to delete citation offense with ID ${offenseId}.`,
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );
    }
};
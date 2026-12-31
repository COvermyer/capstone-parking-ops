
/**
 * Author: Caleb Overmyer
 * Filename: lookup.controller.ts
 * Created: 2026-12-30
 *
 * Description:
 * Handles API requests for retrieving cached lookup data.
 */

import { RequestHandler } from "express";

import lookupService from "./lookup.service";

import {
    AllLookups,
    LookupRecord,
    LookupResponse,
    StateLookupRecord
} from "./lookup.model";

import { HTTP_STATUS } from "../../common/errors/error-codes";

/**
 * Converts a Map of IDs and names into an array of lookup records.
 */
const mapToLookupRecords = (
    lookupMap: Map<number, string>
): LookupRecord[] => {
    return Array.from(lookupMap, ([id, name]) => ({
        id,
        name
    }));
};

/**
 * GET /api/lookups
 *
 * Retrieves all available lookup categories.
 */
export const getAllLookups: RequestHandler = (_req, res) => {
    const states: StateLookupRecord[] = Array.from(
        lookupService.getAllStateCodes(),
        ([state_id, state]) => ({
            state_id,
            state_name: state[0],
            state_abbreviation: state[1]
        })
    );

    const resource: AllLookups = {
        userRoles: mapToLookupRecords(
            lookupService.getAllRoles()
        ),

        permitRequestStatuses: mapToLookupRecords(
            lookupService.getAllPermitRequestStatusCodes()
        ),

        permitStatuses: mapToLookupRecords(
            lookupService.getAllPermitStatusCodes()
        ),

        appealStatuses: mapToLookupRecords(
            lookupService.getAllAppealStatusCodes()
        ),

        states,

        colors: mapToLookupRecords(
            lookupService.getAllColorCodes()
        ),

        vehicleMakes: mapToLookupRecords(
            lookupService.getAllMakeCodes()
        ),

        citationOffenses: Array.from(
            lookupService.getAllCitationOffenseCodes().values()
        ),

        citationStatuses: mapToLookupRecords(
            lookupService.getAllCitationStatusCodes()
        )
    };

    const response: LookupResponse<AllLookups> = {
        success: true,
        resource
    };

    res.status(HTTP_STATUS.OK).json(response);
};

/**
 * GET /api/lookups/roles
 */
export const getUserRoles: RequestHandler = (_req, res) => {
    const response: LookupResponse<LookupRecord[]> = {
        success: true,
        resource: mapToLookupRecords(
            lookupService.getAllRoles()
        )
    };

    res.status(HTTP_STATUS.OK).json(response);
};

/**
 * GET /api/lookups/states
 */
export const getStates: RequestHandler = (_req, res) => {
    const resource: StateLookupRecord[] = Array.from(
        lookupService.getAllStateCodes(),
        ([state_id, state]) => ({
            state_id,
            state_name: state[0],
            state_abbreviation: state[1]
        })
    );

    const response: LookupResponse<StateLookupRecord[]> = {
        success: true,
        resource
    };

    res.status(HTTP_STATUS.OK).json(response);
};

/**
 * GET /api/lookups/colors
 */
export const getColors: RequestHandler = (_req, res) => {
    const response: LookupResponse<LookupRecord[]> = {
        success: true,
        resource: mapToLookupRecords(
            lookupService.getAllColorCodes()
        )
    };

    res.status(HTTP_STATUS.OK).json(response);
};

/**
 * GET /api/lookups/vehicle-makes
 */
export const getVehicleMakes: RequestHandler = (_req, res) => {
    const response: LookupResponse<LookupRecord[]> = {
        success: true,
        resource: mapToLookupRecords(
            lookupService.getAllMakeCodes()
        )
    };

    res.status(HTTP_STATUS.OK).json(response);
};

/**
 * GET /api/lookups/citation-offenses
 */
export const getCitationOffenses: RequestHandler = (_req, res) => {
    const response: LookupResponse<
        ReturnType<typeof lookupService.getAllCitationOffenseCodes> extends Map<number, infer T>
            ? T[]
            : never
    > = {
        success: true,
        resource: Array.from(
            lookupService.getAllCitationOffenseCodes().values()
        )
    };

    res.status(HTTP_STATUS.OK).json(response);
};

/**
 * GET /api/lookups/citation-statuses
 */
export const getCitationStatuses: RequestHandler = (_req, res) => {
    const response: LookupResponse<LookupRecord[]> = {
        success: true,
        resource: mapToLookupRecords(
            lookupService.getAllCitationStatusCodes()
        )
    };

    res.status(HTTP_STATUS.OK).json(response);
};

/**
 * GET /api/lookups/appeal-statuses
 */
export const getAppealStatuses: RequestHandler = (_req, res) => {
    const response: LookupResponse<LookupRecord[]> = {
        success: true,
        resource: mapToLookupRecords(
            lookupService.getAllAppealStatusCodes()
        )
    };

    res.status(HTTP_STATUS.OK).json(response);
};

/**
 * GET /api/lookups/permit-request-statuses
 */
export const getPermitRequestStatuses: RequestHandler = (_req, res) => {
    const response: LookupResponse<LookupRecord[]> = {
        success: true,
        resource: mapToLookupRecords(
            lookupService.getAllPermitRequestStatusCodes()
        )
    };

    res.status(HTTP_STATUS.OK).json(response);
};

/**
 * GET /api/lookups/permit-statuses
 */
export const getPermitStatuses: RequestHandler = (_req, res) => {
    const response: LookupResponse<LookupRecord[]> = {
        success: true,
        resource: mapToLookupRecords(
            lookupService.getAllPermitStatusCodes()
        )
    };

    res.status(HTTP_STATUS.OK).json(response);
};

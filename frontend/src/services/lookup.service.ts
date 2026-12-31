
/**
 * Author: Caleb Overmyer
 * Filename: lookup.service.ts
 * Created: 2026-12-30
 *
 * Description:
 * Service for retrieving lookup resources from the API.
 */

import api from './api';

import {
    AllLookups,
    CitationOffenseLookup,
    LookupRecord,
    LookupResponse,
    StateLookupRecord
} from '../models/lookup.model';

const getAllLookups = async (): Promise<AllLookups> => {
    const response = await api.get<LookupResponse<AllLookups>>(
        '/api/lookups'
    );

    return response.data.resource;
};

const getUserRoles = async (): Promise<LookupRecord[]> => {
    const response = await api.get<LookupResponse<LookupRecord[]>>(
        '/api/lookups/roles'
    );

    return response.data.resource;
};

const getStates = async (): Promise<StateLookupRecord[]> => {
    const response = await api.get<LookupResponse<StateLookupRecord[]>>(
        '/api/lookups/states'
    );

    return response.data.resource;
};

const getColors = async (): Promise<LookupRecord[]> => {
    const response = await api.get<LookupResponse<LookupRecord[]>>(
        '/api/lookups/colors'
    );

    return response.data.resource;
};

const getVehicleMakes = async (): Promise<LookupRecord[]> => {
    const response = await api.get<LookupResponse<LookupRecord[]>>(
        '/api/lookups/vehicle-makes'
    );

    return response.data.resource;
};

const getCitationOffenses = async (): Promise<CitationOffenseLookup[]> => {
    const response = await api.get<
        LookupResponse<CitationOffenseLookup[]>
    >('/api/lookups/citation-offenses');

    return response.data.resource;
};

const getCitationStatuses = async (): Promise<LookupRecord[]> => {
    const response = await api.get<LookupResponse<LookupRecord[]>>(
        '/api/lookups/citation-statuses'
    );

    return response.data.resource;
};

const getAppealStatuses = async (): Promise<LookupRecord[]> => {
    const response = await api.get<LookupResponse<LookupRecord[]>>(
        '/api/lookups/appeal-statuses'
    );

    return response.data.resource;
};

const getPermitRequestStatuses = async (): Promise<LookupRecord[]> => {
    const response = await api.get<LookupResponse<LookupRecord[]>>(
        '/api/lookups/permit-request-statuses'
    );

    return response.data.resource;
};

const getPermitStatuses = async (): Promise<LookupRecord[]> => {
    const response = await api.get<LookupResponse<LookupRecord[]>>(
        '/api/lookups/permit-statuses'
    );

    return response.data.resource;
};

const lookupService = {
    getAllLookups,
    getUserRoles,
    getStates,
    getColors,
    getVehicleMakes,
    getCitationOffenses,
    getCitationStatuses,
    getAppealStatuses,
    getPermitRequestStatuses,
    getPermitStatuses
};

export default lookupService;


/**
 * Author: Caleb Overmyer
 * Filename: lookup.model.ts
 * Created: 2026-12-30
 *
 * Description:
 * Models for lookup resources returned by the API.
 */

export interface LookupRecord {
    id: number;
    name: string;
}

export interface StateLookupRecord {
    state_id: number;
    state_name: string;
    state_abbreviation: string;
}

export interface CitationOffenseLookup {
    offense_code_id: number;
    offense_code: string;
    offense_name: string;
    charge: number;
    appealable: boolean | number;
    created: string;
}

export interface LookupResponse<T> {
    success: boolean;
    resource: T;
}

export interface AllLookups {
    userRoles: LookupRecord[];
    permitRequestStatuses: LookupRecord[];
    permitStatuses: LookupRecord[];
    appealStatuses: LookupRecord[];
    states: StateLookupRecord[];
    colors: LookupRecord[];
    vehicleMakes: LookupRecord[];
    citationOffenses: CitationOffenseLookup[];
    citationStatuses: LookupRecord[];
}

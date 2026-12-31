/**
 * Author: Caleb Overmyer
 * Filename: lookup.model.ts
 * Created: 2026-12-30
 *
 * Description:
 * Interfaces defining lookup API response structures.
 */


/**
 * Author: Caleb Overmyer
 * Filename: lookup.model.ts
 * Created: 2026-12-30
 *
 * Description:
 * Interfaces defining lookup API response structures.
 */

import { CitationOffenseCode } from "../citations/citation-offense-codes/citation-offense-code.model";

/**
 * Standard response structure for lookup endpoints.
 */
export interface LookupResponse<T> {
    success: boolean;
    resource: T;
}

/**
 * Generic lookup record.
 * Used for roles, colors, vehicle makes, and status codes.
 */
export interface LookupRecord {
    id: number;
    name: string;
}

/**
 * Vehicle state lookup record. - needs specialized fields for name and abbreviation - its a pain in the ass
 */
export interface StateLookupRecord {
    state_id: number;
    state_name: string;
    state_abbreviation: string;
}

/**
 * All lookup resources returned by GET /lookups.
 */
export interface AllLookups {
    userRoles: LookupRecord[];
    permitRequestStatuses: LookupRecord[];
    permitStatuses: LookupRecord[];
    appealStatuses: LookupRecord[];
    states: StateLookupRecord[];
    colors: LookupRecord[];
    vehicleMakes: LookupRecord[];
    citationOffenses: CitationOffenseCode[];
    citationStatuses: LookupRecord[];
}

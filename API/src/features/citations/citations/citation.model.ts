
/**
 * Author: Caleb Overmyer
 * Filename: citation.model.ts
 * Created: 2026-11-28
 */

export interface Citation {
    citation_id: number;
    barcode: string;
    citation_status_code: string;
    vehicle_id: number;
    user_id?: number;
    appeal_id?: number;
    appeal_status_code?: number;
    location_id: number;
    created?: string;
}

/**
 * Defines the contract for creating a citation.
 * Excludes database-generated fields.
 */
export type CreateCitationRequest = Omit<
    Citation,
    "citation_id" | "created"
>;

/**
 * Defines the contract for updating a citation.
 */
export interface UpdateCitationRequest {
    citation_id: number;
    barcode?: string;
    citation_status_code?: string;
    vehicle_id?: number;
    user_id?: number;
    appeal_id?: number;
    appeal_status_code?: number;
    location_id?: number;
}

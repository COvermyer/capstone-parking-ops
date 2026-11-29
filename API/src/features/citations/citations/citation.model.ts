/**
 * Author: Caleb Overmyer
 * Filename: citation.dao.ts
 * Created: 2026-11-28
 */

export interface Citation {
    citation_id: number;
    barcode: string;
    citation_status_code: string;
    user_id?: number;
    appeal_id?: number;
    appeal_status_code?: number;
    location_id: number;
    created?: string;
}

export interface UpdateCitationRequest {
    citation_id: number;
    barcode?: string;
    citation_status_code?: string;
    user_id?: number;
    appeal_id?: number;
    appeal_status_code?: number;
    location_id?: number;
}
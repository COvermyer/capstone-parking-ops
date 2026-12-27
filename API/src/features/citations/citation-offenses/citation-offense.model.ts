/**
 * Author: Caleb Overmyer
 * Filename: citation-offense.model.ts
 * Created: 2026-11-29
 */

export interface CitationOffense {
    offense_id: number;
    citation_id: number;
    offense_code_id: number;
}

export type CreateCitationOffenseRequest = Omit<CitationOffense, "offense_id">;
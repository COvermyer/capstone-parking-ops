
/**
 * Represents an offense code associated with a citation.
 */

export interface CitationOffenseCode {
    offense_code_id: number;
    offense_code: string;
    offense_name: string;
    charge: number;
    appealable: boolean;
    created: string;
}

export interface UpdateCitationOffenseCodeRequest {
    offense_code_id: number;
    offense_code?: string;
    offense_name?: string;
    charge?: number;
    appealable?: boolean;
}

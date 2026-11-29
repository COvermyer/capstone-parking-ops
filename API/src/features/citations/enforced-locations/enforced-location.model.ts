/**
 * Author: Caleb Overmyer
 * Filename: enforced-location.model.ts
 * Created: 2026-11-28
 */

export interface EnforcedLocation {
    location_id: number;
    location_name: string;
    location_number?: number;
    created?: string;
}

/**
 * Author: Caleb Overmyer
 * Filename: lot.model.ts
 * Created: 2026-11-29
 */

export interface Lot {
    lot_id: number;
    lot_name: string;
    total_spaces: number;
    lot_code: string;
    created?: string;
}

export interface CreateLotRequest {
    lot_name: string;
    total_spaces: number;
    lot_code: string;
}

export interface UpdateLotRequest {
    lot_id: number;
    lot_name?: string;
    total_spaces?: number;
    lot_code?: string;
}

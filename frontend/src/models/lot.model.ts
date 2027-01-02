
export interface Lot {
    lot_id: number;
    lot_name: string;
    total_spaces: number;
    lot_code: string;
    created?: string;
}

export interface GetLotsResponse {
    success: boolean;
    lots: Lot[];
}

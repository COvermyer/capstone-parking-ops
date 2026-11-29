/**
 * Author: Caleb Overmyer
 * Filename: appeal.model.ts
 * Created: 2026-11-28
 */

export interface Appeal {
    appeal_id: number;
    appeal_status_code: number;
    appeal_text: string;
    appeal_date?: string;
}

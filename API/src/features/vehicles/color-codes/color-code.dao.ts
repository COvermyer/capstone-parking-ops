/**
 * Author: Caleb Overmyer
 * Filename: color-code.dao.ts
 * Created: 07/10/2026
 * Last Updated: 07/10/2026
 */
import { OkPacket, PoolConnection } from 'mysql';
import { getExecutor, executeWithExecutor } from '../../../services/mysql.connector';
import { ColorCode } from './color-code.model';
import { colorCodeQueries } from './color-code.queries';

// =============================
//              CREATE
// =============================
export const createColorCode = async (colorCode: ColorCode, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, colorCodeQueries.createColorCode, [colorCode.color_name])
};

// =============================
//              READ
// =============================
/**
 * 
 * @returns 
 */
export const readColorCodes = async (connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<ColorCode[]>(executor, colorCodeQueries.getColorCodes, []);
}

/**
 * 
 * @param color_id 
 * @returns 
 */
export const readColorCodeById = async (color_id: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<ColorCode[]>(executor, colorCodeQueries.getColorCodeById, [color_id]);
}

/**
 * @param color_name 
 * @returns 
 */
export const readColorCodeByName = async (color_name: string, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<ColorCode[]>(executor, colorCodeQueries.getColorCodeByName, [color_name.toUpperCase()]);
}

// =============================
//              UPDATE
// =============================
export const updateColorCode = async (colorCode: ColorCode, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, colorCodeQueries.updateColorCode, [colorCode.color_name, colorCode.color_id]);
};

// =============================
//              DELETE
// =============================
export const deleteColorCode = async (colorId: number, connection?: PoolConnection) => {
    const executor = getExecutor(connection);
    return executeWithExecutor<OkPacket>(executor, colorCodeQueries.deleteColorCode, [colorId]);
};
/**

Author: Caleb Overmyer

Filename: barcode.service.ts

Created: 2026-12-30



Description:

Centralized sequential barcode generation service.

Generates unique, year-based barcodes using the

barcode_sequences database table.
*/

import { PoolConnection } from "mysql";

import {
    executeWithExecutor,
    transaction
} from "./mysql.connector";

import { AppError } from "../common/errors/app.error";
import { HTTP_STATUS } from "../common/errors/error-codes";

const BARCODE_NUMBER_LENGTH = 6;

/**
Generate the next sequential barcode for a resource.
Format: PREFIX-YYYY-XXXXX

Examples:
PER-2026-00001
CIT-2026-00001

Sequence allocation is atomic and managed by MySQL.
@param prefix Resource-specific barcode prefix.
@returns The next sequential barcode.
*/
export const generateBarcode = async (
    prefix: string
): Promise<string> => {

    const normalizedPrefix = prefix.trim().toUpperCase();

    if (!/^[A-Z]{2,5}$/.test(normalizedPrefix)) {
        throw new AppError(
            "Invalid barcode prefix.",
            HTTP_STATUS.BAD_REQUEST
        );
    }

    const currentYear = new Date().getFullYear();

    try {
        const sequenceNumber = await transaction(
            async (connection: PoolConnection): Promise<number> => {

                /**
                 * Create the sequence record if it does not exist.
                 * Otherwise, atomically increment the existing sequence.
                 */
                await executeWithExecutor<any>(
                    connection,
                    `
                 INSERT INTO barcode_sequences (
                     resource_prefix,
                     sequence_year,
                     last_number
                 )
                 VALUES (?, ?, 1)
                 ON DUPLICATE KEY UPDATE
                     last_number = last_number + 1
             `,
                    [
                        normalizedPrefix,
                        currentYear
                    ]
                );

                /**
                 * Retrieve the newly allocated sequence number.
                 */
                const results = await executeWithExecutor<
                    { last_number: number }[]
                >(
                    connection,
                    `
                 SELECT last_number
                 FROM barcode_sequences
                 WHERE resource_prefix = ?
                   AND sequence_year = ?
             `,
                    [
                        normalizedPrefix,
                        currentYear
                    ]
                );

                const number = Number(results[0]?.last_number);

                if (
                    !Number.isSafeInteger(number) ||
                    number <= 0
                ) {
                    throw new Error(
                        "Invalid barcode sequence returned by database."
                    );
                }

                return number;
            }
        );

        const formattedNumber = sequenceNumber
            .toString()
            .padStart(BARCODE_NUMBER_LENGTH, "0");

        return `${normalizedPrefix}-${currentYear}-${formattedNumber}`;

    } catch (error) {

        if (error instanceof AppError) {
            throw error;
        }

        console.error(
            "[barcode.service][generateBarcode][Error]:",
            error
        );

        throw new AppError(
            "Unable to generate barcode.",
            HTTP_STATUS.INTERNAL_SERVER_ERROR
        );

    }
};

/**
 * Author: Caleb Overmyer
 * Filename: logger.middleware.ts
 * Created: 07/10/2026
 * Last Updated: 01/01/2027
 */

import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

/**
 * Takes machine time and converts it to human readable operation time.
 * @param time The high-resolution time tuple
 * @returns The processing time in milliseconds
 */
const getProcessingTimeInMs = (time: [number, number]): string => {
    return `${(time[0] * 1000 + time[1] / 1e6).toFixed(2)}ms`;
};

/**
 * Formats a timestamp into a human-readable string.
 * @param date The date to format
 * @returns Formatted timestamp
 */
const getTimestamp = (date: Date): string => {
    return date.toISOString();
};

/**
 * Converts IPv4-mapped IPv6 addresses into standard IPv4 format.
 * @param ip The client IP address
 * @returns Normalized IPv4 address or original IP if not IPv4-mapped
 */
const getIPv4Address = (ip: string): string => {
    if (ip.startsWith('::ffff:')) {
        return ip.substring(7);
    }

    return ip;
};

/**
 * Middleware function to log incoming API requests and responses.
 * Each request is assigned a unique UUID for traceability.
 *
 * @param req Express request object
 * @param res Express response object
 * @param next Express next function
 */
export default function logger(
    req: Request,
    res: Response,
    next: NextFunction
): void {
    // Generate unique request identifier
    const id = uuidv4();

    // Capture request timestamp
    const timestamp = getTimestamp(new Date());

    // Capture request information
    const { method, originalUrl } = req;
    const ip = getIPv4Address(req.ip || 'UNKNOWN');

    // Start execution timer
    const start = process.hrtime();

    // Format request identifier and timestamp
    const idText = `[${id}]`;
    const timeStampText = `[${timestamp}]`;

    // Log incoming request
    console.log(
        `[logger.middleware]${idText}${timeStampText}` +
        // `[IP:${ip}]` +
        ` ${method}:${originalUrl} START`
    );

    // Log response once completed
    res.once('finish', () => {
        // Calculate processing time
        const end = process.hrtime(start);
        const processingTime = getProcessingTimeInMs(end);

        // Retrieve authenticated user ID
        const userId = req.user?.user_id ?? '0';

        // Log completed request
        console.log(
            `[logger.middleware]${idText}${timeStampText} ` +
            // `[USER:${userId}]` + 
            // `[IP:${ip}] ${method}:${originalUrl} ` +
            `${res.statusCode} END:${processingTime}`
        );
    });

    // Continue middleware execution
    next();
}

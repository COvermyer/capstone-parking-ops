
import { Request, Response, NextFunction } from 'express';

import { sanitizeValue } from '../utils/sanitize';

/**
 * Sanitizes request body and query parameters.
 */
export function sanitizeInput(
    req: Request,
    res: Response,
    next: NextFunction
): void {

    // Sanitize request body.
    if (req.body !== undefined) {
        req.body = sanitizeValue(req.body);
    }

    // Express 5 exposes req.query through a getter.
    // Define an own property containing the sanitized result.
    const sanitizedQuery = sanitizeValue(req.query);

    Object.defineProperty(req, 'query', {
        configurable: true,
        enumerable: true,
        writable: true,
        value: sanitizedQuery
    });

    next();
}

/**
 * Sanitizes route parameters.
 *
 * Must be registered as route-level middleware because
 * Express populates req.params during route matching.
 */
export function sanitizeParams(
    req: Request,
    res: Response,
    next: NextFunction
): void {

    req.params = sanitizeValue(req.params) as typeof req.params;

    next();
}

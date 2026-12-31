/**
 * Author: Caleb Overmyer
 * Filename: app.ts
 * Created: 07/06/2026
 * Last Updated: 07/13/2026
 */
// =============================
//       EXTERNAL IMPORTS
// =============================

import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
// Load environment variables early since some imports depend on them, apparently. idk why but this fixes the problem.
dotenv.config({ quiet: true });

import cors from 'cors';
import helmet from 'helmet';
import https from 'https';
import fs from 'fs';
import path from 'path';

// =============================
//       INTERNAL IMPORTS
// =============================

// Middleware
import logger from './middleware/logger.middleware';
import { apiRateLimiter } from './middleware/rate-limit.middleware';
import { errorHandler } from './middleware/error-handler.middleware';
import { sanitizeInput, sanitizeParams } from './middleware/sanitize.middleware';

// Services
import lookupService from './features/lookups/lookup.service';

// Routes
import authRoutes from './features/auth/auth.routes';

import lookupRoutes from './features/lookups/lookup.routes'

import userRoutes from './features/users/users/user.routes';
import vehicleRoutes from './features/vehicles/vehicles/vehicle.router';
import citationRoutes from './features/citations/citations/citation.router';
import citationCommentRoutes from './features/citations/citation-comments/citation-comment.routes';

import lotRoutes from './features/permits/lots/lot.routes';
import permitRequestRoutes from './features/permits/permit-requests/permit-request.routes';
import permitAssignmentRoutes from './features/permits/permit-assignments/permit-assignment.routes';

// =============================
//       CONFIGURATION
// =============================


const app = express();
const port = process.env.PORT || 3000;

// Trust reverse proxy for client IP resolution
app.set('trust proxy', 1);

// =============================
//       GLOBAL MIDDLEWARE
// =============================

// Development logging
if (process.env.NODE_ENV === 'development') {
    app.use(logger);
}

// Security headers
app.use(helmet());

// Cross-Origin Resource Sharing
app.use(cors());

// Parse incoming JSON requests
app.use(express.json());

// Parse URL-encoded request bodies
app.use(express.urlencoded({ extended: true }));

// Global API rate limiting
app.use(apiRateLimiter);

// Global input sanitization
app.use(sanitizeInput);

// =============================
//          API ROUTES
// =============================

// Authentication
app.use('/auth', authRoutes, sanitizeParams);

// Lookup service
app.use('/api/lookups', lookupRoutes, sanitizeParams);

// Users
app.use('/api/users', userRoutes, sanitizeParams);

// Vehicles
app.use('/api/vehicles', vehicleRoutes, sanitizeParams);

// Citations
app.use('/api/citations', citationRoutes, sanitizeParams);
app.use('/api/citations', citationCommentRoutes, sanitizeParams);

// Parking lots
app.use('/api/lots', lotRoutes, sanitizeParams);

// Permit requests
app.use('/api/permit-requests', permitRequestRoutes, sanitizeParams);

// Permit assignments
app.use('/api/permit-assignments', permitAssignmentRoutes, sanitizeParams);

// =============================
//         HEALTH CHECK
// =============================

app.get('/health', (_req: Request, res: Response) => {
    res.json({
        status: 'OK',
        timestamp: new Date()
    });
}, sanitizeParams);

// =============================
//       ERROR HANDLING
// =============================

// Keep error handling after all routes
app.use(errorHandler);


/**
 * Server start function that initializes the lookup service and starts the Express server.
 * It also configures environment-specific settings, such as logging middleware for development mode.
 * The server listens on the specified port and logs relevant information to the console.
 */
async function start() {
    try {
        if (process.env.NODE_ENV === 'production') {
                // Production-specific settings can be added here
                console.warn('[app.ts][start][WARN] Running in production mode');
        } else if (process.env.NODE_ENV === 'development') {
            app.use(logger); // Use the logger middleware in development mode
        } 

        // Initialize the lookup service to populate static lookup tables in memory
        await lookupService.initialize();

        // Generate or retrieve a trusted localhost certificate
        const tlsOptions = {
            key: fs.readFileSync(
                path.resolve(process.cwd(), 'certs/localhost-key.pem')
            ),
            cert: fs.readFileSync(
                path.resolve(process.cwd(), 'certs/localhost.pem')
            ),
            minVersion: 'TLSv1.2' as const
        }

        // Create HTTPS server
        const server = https.createServer(tlsOptions, app);

        server.listen(port, () => {
            // console.log(`Server is running on port ${port}`);
            console.log(`[app.ts][start][Info] Running at: https://localhost:${port}`);
            console.log(`[app.ts][start][Info] Environment: ${process.env.NODE_ENV}`);
        });
    } catch (error) {
        console.log(`[app.ts][start][ERROR] Failed to start: ${error}`);
        process.exit(1);
    }
}

// Start the server
start();


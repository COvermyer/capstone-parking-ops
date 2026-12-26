import { Request, Response, NextFunction } from "express";
import { AppError } from "../common/errors/app.error";

export const errorHandler = (
    err: Error,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            message: err.message
        });
    }

    console.error("API Error:", err);

    return res.status(500).json({
        success: false,
        message: 'Internal Server Error'
    });
};
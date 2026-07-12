
import multer from "multer";
import AppError from "../utils/AppError.js";

const errorMiddleware = (err, req, res, next) => {
    // if (process.env.NODE_ENV !== "production") {
    //     console.error(err);
    // }

    if (err instanceof multer.MulterError) {
        return res.status(400).json({ success: false, message: err.message });
    }

    if (err.name === "CastError") {
        return res.status(400).json({ success: false, message: "Invalid resource id" });
    }

    if (err.code === 11000) {
        return res.status(409).json({ success: false, message: "Duplicate resource", fields: Object.keys(err.keyPattern || {}) });
    }
    
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            message: err.message,
            details: err.details || undefined
        });
    }

    return res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
        details: err.details || undefined
    });
};

export default errorMiddleware;

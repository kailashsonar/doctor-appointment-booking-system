
import AppError from "../utils/AppError.js";

const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        const hasRole = allowedRoles.includes(req.user?.role);
        if (!hasRole) {
            return next(new AppError("Forbidden: You do not have permission to access this resource", 403));
        }

        next();
    };
};

export default authorizeRoles;

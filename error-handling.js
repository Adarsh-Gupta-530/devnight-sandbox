class AppError extends Error {
    constructor(message, statusCode = 500, errorCode = 'INTERNAL_SERVER_ERROR', details = null) {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.details = details;
        this.timestamp = new Date().toISOString();
        Error.captureStackTrace(this, this.constructor);
    }
}

class BadRequestError extends AppError {
    constructor(message = 'Bad Request', errorCode = 'BAD_REQUEST', details = null) {
        super(message, 400, errorCode, details);
    }
}

class UnauthorizedError extends AppError {
    constructor(message = 'Unauthorized', errorCode = 'UNAUTHORIZED', details = null) {
        super(message, 401, errorCode, details);
    }
}

class ForbiddenError extends AppError {
    constructor(message = 'Forbidden', errorCode = 'FORBIDDEN', details = null) {
        super(message, 403, errorCode, details);
    }
}

class NotFoundError extends AppError {
    constructor(message = 'Not Found', errorCode = 'NOT_FOUND', details = null) {
        super(message, 404, errorCode, details);
    }
}

class ConflictError extends AppError {
    constructor(message = 'Conflict', errorCode = 'CONFLICT', details = null) {
        super(message, 409, errorCode, details);
    }
}

class ValidationError extends AppError {
    constructor(message = 'Validation Error', errorCode = 'VALIDATION_ERROR', details = null) {
        super(message, 422, errorCode, details);
    }
}

function logger(level, message, meta = {}) {
    const logEntry = {
        timestamp: new Date().toISOString(),
        level: level.toUpperCase(),
        message,
        ...meta
    };
    const logStr = JSON.stringify(logEntry);
    if (level.toLowerCase() === 'error') {
        console.error(logStr);
    } else if (level.toLowerCase() === 'warn') {
        console.warn(logStr);
    } else {
        console.log(logStr);
    }
    return logEntry;
}

function errorHandler(err, req, res, next) {
    let statusCode = err.statusCode || 500;
    let errorCode = err.errorCode || 'INTERNAL_SERVER_ERROR';
    let message = err.message || 'Internal Server Error';
    let details = err.details || null;

    if (!(err instanceof AppError)) {
        if (err.name === 'SyntaxError' && err.status === 400 && 'body' in err) {
            statusCode = 400;
            errorCode = 'INVALID_JSON';
            message = 'Invalid JSON payload received';
        } else {
            statusCode = 500;
            errorCode = 'INTERNAL_SERVER_ERROR';
            message = process.env.NODE_ENV === 'production' ? 'Internal Server Error' : (err.message || 'Internal Server Error');
        }
    }

    const errorLog = {
        message: err.message,
        statusCode,
        errorCode,
        stack: err.stack,
        path: req && req.originalUrl ? req.originalUrl : undefined,
        method: req && req.method ? req.method : undefined
    };

    if (statusCode >= 500) {
        logger('error', 'Server error encountered', errorLog);
    } else {
        logger('warn', 'Client error encountered', errorLog);
    }

    if (res && typeof res.status === 'function' && typeof res.json === 'function') {
        const responseBody = {
            success: false,
            error: {
                code: errorCode,
                message: message,
                ...(details ? { details } : {}),
                timestamp: err.timestamp || new Date().toISOString()
            }
        };
        res.status(statusCode).json(responseBody);
    } else {
        return {
            statusCode,
            body: {
                success: false,
                error: {
                    code: errorCode,
                    message: message,
                    ...(details ? { details } : {}),
                    timestamp: err.timestamp || new Date().toISOString()
                }
            }
        };
    }
}

function asyncHandler(fn) {
    return function(req, res, next) {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}

module.exports = {
    AppError,
    BadRequestError,
    UnauthorizedError,
    ForbiddenError,
    NotFoundError,
    ConflictError,
    ValidationError,
    logger,
    errorHandler,
    asyncHandler
};

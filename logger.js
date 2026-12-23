const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

class Logger {
    constructor(options = {}) {
        this.level = options.level || process.env.LOG_LEVEL || "info";
        this.destination = options.destination || null; // fs.WriteStream or path string or console
        this.levels = { debug: 0, info: 1, warn: 2, error: 3 };
        this._maxSize = options.maxSize || 5 * 1024 * 1024; // 5MB default for rotation
        this._currentSize = 0;
        
        if (typeof this.destination === "string") {
            const resolvedPath = path.resolve(this.destination);
            const dir = path.dirname(resolvedPath);
            if (!fs.existsSync(dir)) {
                fs.mkdirSync(dir, { recursive: true });
            }
            if (fs.existsSync(resolvedPath)) {
                try {
                    this._currentSize = fs.statSync(resolvedPath).size;
                } catch (e) {
                    this._currentSize = 0;
                }
            }
            this._logFilePath = resolvedPath;
        }
    }

    _shouldLog(level) {
        const currentLevelVal = this.levels[this.level.toLowerCase()] ?? 1;
        const targetLevelVal = this.levels[level.toLowerCase()] ?? 1;
        return targetLevelVal >= currentLevelVal;
    }

    _rotateIfNeeded(logString) {
        if (!this._logFilePath) return;
        const len = Buffer.byteLength(logString, "utf8");
        if (this._currentSize + len > this._maxSize) {
            try {
                const rotatedPath = `${this._logFilePath}.${Date.now()}`;
                if (fs.existsSync(this._logFilePath)) {
                    fs.renameSync(this._logFilePath, rotatedPath);
                }
                this._currentSize = 0;
            } catch (e) {
                // Ignore rotation failures
            }
        }
    }

    _write(level, message, meta = {}) {
        if (!this._shouldLog(level)) return;

        const entry = {
            timestamp: new Date().toISOString(),
            level: level.toLowerCase(),
            message,
            ...meta
        };

        const line = JSON.stringify(entry) + "\n";

        if (this._logFilePath) {
            this._rotateIfNeeded(line);
            try {
                fs.appendFileSync(this._logFilePath, line, "utf8");
                this._currentSize += Buffer.byteLength(line, "utf8");
            } catch (e) {
                // fallback to console if file write fails
                process.stdout.write(line);
            }
        } else {
            process.stdout.write(line);
        }
    }

    debug(message, meta) { this._write("debug", message, meta); }
    info(message, meta) { this._write("info", message, meta); }
    warn(message, meta) { this._write("warn", message, meta); }
    error(message, meta) { this._write("error", message, meta); }
}

const defaultLogger = new Logger();

function requestContextMiddleware(logger = defaultLogger) {
    return (req, res, next) => {
        const requestId = req.headers && (req.headers["x-request-id"] || req.headers["x-correlation-id"]) 
            ? (Array.isArray(req.headers["x-request-id"]) ? req.headers["x-request-id"][0] : (req.headers["x-request-id"] || req.headers["x-correlation-id"]))
            : crypto.randomUUID();

        req.requestId = requestId;
        if (res.setHeader) {
            res.setHeader("X-Request-ID", requestId);
        }

        const start = process.hrtime();

        logger.info("Incoming request", {
            requestId,
            method: req.method,
            url: req.url,
            headers: req.headers
        });

        const originalEnd = res.end;
        res.end = function (chunk, encoding, callback) {
            const diff = process.hrtime(start);
            const durationMs = (diff[0] * 1e3 + diff[1] * 1e-6).toFixed(3);

            logger.info("Request completed", {
                requestId,
                method: req.method,
                url: req.url,
                statusCode: res.statusCode,
                durationMs: parseFloat(durationMs)
            });

            if (originalEnd) {
                return originalEnd.call(this, chunk, encoding, callback);
            }
        };

        if (typeof next === "function") {
            next();
        }
    };
}

class ErrorTracker {
    constructor(logger = defaultLogger) {
        this.logger = logger;
        this.errors = [];
    }

    captureException(err, context = {}) {
        const errorInfo = {
            message: err.message,
            stack: err.stack,
            name: err.name,
            timestamp: new Date().toISOString(),
            ...context
        };
        this.errors.push(errorInfo);
        this.logger.error("Unhandled exception captured", errorInfo);
        return errorInfo;
    }
}

const defaultErrorTracker = new ErrorTracker(defaultLogger);

module.exports = {
    Logger,
    defaultLogger,
    requestContextMiddleware,
    ErrorTracker,
    defaultErrorTracker
};

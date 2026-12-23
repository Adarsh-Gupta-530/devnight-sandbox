const assert = require("node:assert/strict");

function loadConfig(env = process.env) {
    const nodeEnv = env.NODE_ENV || "development";
    
    // Define safe defaults based on environment
    const defaults = {
        PORT: nodeEnv === "production" ? 8080 : 3000,
        LOG_LEVEL: nodeEnv === "production" ? "info" : "debug",
        HOST: nodeEnv === "production" ? "0.0.0.0" : "localhost",
    };

    // Required variables per environment
    const requiredVars = nodeEnv === "production" 
        ? ["DATABASE_URL"] 
        : [];

    // Validate required variables
    for (const key of requiredVars) {
        if (!env[key]) {
            throw new Error(`Missing required environment variable: ${key}`);
        }
    }

    return {
        NODE_ENV: nodeEnv,
        PORT: parseInt(env.PORT || defaults.PORT, 10),
        LOG_LEVEL: env.LOG_LEVEL || defaults.LOG_LEVEL,
        HOST: env.HOST || defaults.HOST,
        DATABASE_URL: env.DATABASE_URL || (nodeEnv === "production" ? undefined : "sqlite://dev.db"),
    };
}

module.exports = { loadConfig };

const assert = require("node:assert/strict");
const test = require("node:test");
const { loadConfig } = require("./config");

test("loadConfig uses development defaults when NODE_ENV is unset", () => {
    const config = loadConfig({ NODE_ENV: undefined });
    assert.equal(config.NODE_ENV, "development");
    assert.equal(config.PORT, 3000);
    assert.equal(config.LOG_LEVEL, "debug");
    assert.equal(config.HOST, "localhost");
    assert.equal(config.DATABASE_URL, "sqlite://dev.db");
});

test("loadConfig uses production defaults and validates required DATABASE_URL", () => {
    assert.throws(() => {
        loadConfig({ NODE_ENV: "production" });
    }, {
        message: "Missing required environment variable: DATABASE_URL",
    });

    const config = loadConfig({ NODE_ENV: "production", DATABASE_URL: "postgres://prod" });
    assert.equal(config.NODE_ENV, "production");
    assert.equal(config.PORT, 8080);
    assert.equal(config.LOG_LEVEL, "info");
    assert.equal(config.HOST, "0.0.0.0");
    assert.equal(config.DATABASE_URL, "postgres://prod");
});

test("loadConfig respects explicit overrides", () => {
    const config = loadConfig({
        NODE_ENV: "development",
        PORT: "4000",
        LOG_LEVEL: "warn",
        HOST: "127.0.0.1",
        DATABASE_URL: "sqlite://custom.db",
    });
    assert.equal(config.PORT, 4000);
    assert.equal(config.LOG_LEVEL, "warn");
    assert.equal(config.HOST, "127.0.0.1");
    assert.equal(config.DATABASE_URL, "sqlite://custom.db");
});

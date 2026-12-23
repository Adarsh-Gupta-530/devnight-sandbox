const assert = require("node:assert/strict");
const test = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { Logger, requestContextMiddleware, ErrorTracker } = require("./logger");

test("Logger outputs JSON according to log level", () => {
    let output = "";
    const mockDest = {
        write: (str) => { output += str; }
    };
    
    // Test with custom mock destination or capture stdout
    const tempLogPath = path.join(__dirname, "test-output.log");
    if (fs.existsSync(tempLogPath)) fs.unlinkSync(tempLogPath);

    const logger = new Logger({ level: "warn", destination: tempLogPath });
    logger.info("should not be logged");
    logger.warn("should be logged as warning", { foo: "bar" });

    const content = fs.readFileSync(tempLogPath, "utf8");
    const parsed = JSON.parse(content.trim());

    assert.equal(parsed.level, "warn");
    assert.equal(parsed.message, "should be logged as warning");
    assert.equal(parsed.foo, "bar");
    assert.ok(parsed.timestamp);

    fs.unlinkSync(tempLogPath);
});

test("requestContextMiddleware assigns request ID and measures duration", () => {
    const logs = [];
    const customLogger = {
        info: (msg, meta) => logs.push({ msg, meta })
    };

    const middleware = requestContextMiddleware(customLogger);

    const req = {
        method: "GET",
        url: "/test",
        headers: {}
    };

    const res = {
        statusCode: 200,
        setHeader: (key, val) => { res[key] = val; }
    };

    let nextCalled = false;
    middleware(req, res, () => {
        nextCalled = true;
    });

    assert.equal(nextCalled, true);
    assert.ok(req.requestId);
    assert.equal(res["X-Request-ID"], req.requestId);
    assert.equal(logs.length, 1);
    assert.equal(logs[0].msg, "Incoming request");

    res.end();
    assert.equal(logs.length, 2);
    assert.equal(logs[1].msg, "Request completed");
    assert.equal(logs[1].meta.statusCode, 200);
    assert.equal(typeof logs[1].meta.durationMs, "number");
});

test("ErrorTracker captures exceptions", () => {
    const errorLogs = [];
    const customLogger = {
        error: (msg, meta) => errorLogs.push({ msg, meta })
    };

    const tracker = new ErrorTracker(customLogger);
    const err = new Error("Something went wrong");
    const captured = tracker.captureException(err, { userId: 123 });

    assert.equal(captured.message, "Something went wrong");
    assert.equal(captured.userId, 123);
    assert.equal(errorLogs.length, 1);
    assert.equal(errorLogs[0].msg, "Unhandled exception captured");
});

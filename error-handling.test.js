const assert = require("node:assert/strict");
const test = require("node:test");
const {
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
} = require("./error-handling");

test("Custom exceptions inherit correctly and have proper status codes and error codes", () => {
    const base = new AppError("Base error", 500, "BASE_ERROR");
    assert.equal(base.message, "Base error");
    assert.equal(base.statusCode, 500);
    assert.equal(base.errorCode, "BASE_ERROR");
    assert.ok(base.timestamp);

    const badReq = new BadRequestError("Invalid input", "INVALID_INPUT", { field: "email" });
    assert.equal(badReq.statusCode, 400);
    assert.equal(badReq.errorCode, "INVALID_INPUT");
    assert.deepEqual(badReq.details, { field: "email" });

    const unauth = new UnauthorizedError();
    assert.equal(unauth.statusCode, 401);
    assert.equal(unauth.errorCode, "UNAUTHORIZED");

    const forbid = new ForbiddenError();
    assert.equal(forbid.statusCode, 403);
    assert.equal(forbid.errorCode, "FORBIDDEN");

    const notFound = new NotFoundError();
    assert.equal(notFound.statusCode, 404);
    assert.equal(notFound.errorCode, "NOT_FOUND");

    const conflict = new ConflictError();
    assert.equal(conflict.statusCode, 409);
    assert.equal(conflict.errorCode, "CONFLICT");

    const validation = new ValidationError();
    assert.equal(validation.statusCode, 422);
    assert.equal(validation.errorCode, "VALIDATION_ERROR");
});

test("Logger produces structured log objects", () => {
    const logResult = logger("info", "Test log message", { extra: "data" });
    assert.equal(logResult.level, "INFO");
    assert.equal(logResult.message, "Test log message");
    assert.equal(logResult.extra, "data");
    assert.ok(logResult.timestamp);
});

test("errorHandler formats AppError into standardized JSON response", () => {
    const err = new NotFoundError("User not found", "USER_NOT_FOUND");
    const req = { originalUrl: "/api/users/123", method: "GET" };
    let statusCalled = null;
    let jsonCalled = null;
    const res = {
        status(code) {
            statusCalled = code;
            return this;
        },
        json(body) {
            jsonCalled = body;
            return this;
        }
    };

    errorHandler(err, req, res, () => {});

    assert.equal(statusCalled, 404);
    assert.equal(jsonCalled.success, false);
    assert.equal(jsonCalled.error.code, "USER_NOT_FOUND");
    assert.equal(jsonCalled.error.message, "User not found");
    assert.ok(jsonCalled.error.timestamp);
});

test("errorHandler formats standard Error or unknown errors as 500", () => {
    const err = new Error("Something went wrong");
    const req = { originalUrl: "/api/test", method: "POST" };
    let statusCalled = null;
    let jsonCalled = null;
    const res = {
        status(code) {
            statusCalled = code;
            return this;
        },
        json(body) {
            jsonCalled = body;
            return this;
        }
    };

    errorHandler(err, req, res, () => {});

    assert.equal(statusCalled, 500);
    assert.equal(jsonCalled.success, false);
    assert.equal(jsonCalled.error.code, "INTERNAL_SERVER_ERROR");
    assert.equal(jsonCalled.error.message, "Something went wrong");
});

test("errorHandler returns direct object when response object is missing or invalid", () => {
    const err = new BadRequestError("Bad request test");
    const result = errorHandler(err, null, null, null);
    assert.equal(result.statusCode, 400);
    assert.equal(result.body.success, false);
    assert.equal(result.body.error.code, "BAD_REQUEST");
    assert.equal(result.body.error.message, "Bad request test");
});

test("asyncHandler catches errors and forwards them to next", async () => {
    const expectedError = new Error("Async failure");
    const asyncFn = asyncHandler(async (req, res, next) => {
        throw expectedError;
    });

    let nextCalledWith = null;
    const next = (err) => {
        nextCalledWith = err;
    };

    await asyncFn({}, {}, next);
    assert.equal(nextCalledWith, expectedError);
});

test("asyncHandler passes successful execution normally", async () => {
    const asyncFn = asyncHandler(async (req, res, next) => {
        return "success";
    });

    let nextCalled = false;
    const next = () => {
        nextCalled = true;
    };

    const result = await asyncFn({}, {}, next);
    assert.equal(nextCalled, false);
});

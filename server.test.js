const assert = require("node:assert/strict");
const test = require("node:test");
const { RateLimiter, createServer } = require("./server");

test("RateLimiter allows requests under limit", () => {
    const limiter = new RateLimiter({ maxRequests: 2, authMaxRequests: 1, windowMs: 1000 });
    const req = { socket: { remoteAddress: '127.0.0.1' }, headers: {} };
    
    const res1 = limiter.checkLimit(limiter.getClientIP(req), false);
    assert.equal(res1.allowed, true);
    assert.equal(res1.remaining, 1);

    const res2 = limiter.checkLimit(limiter.getClientIP(req), false);
    assert.equal(res2.allowed, true);
    assert.equal(res2.remaining, 0);

    const res3 = limiter.checkLimit(limiter.getClientIP(req), false);
    assert.equal(res3.allowed, false);
    assert.ok(res3.retryAfter > 0);
});

test("RateLimiter enforces stricter limits on auth endpoints", () => {
    const limiter = new RateLimiter({ maxRequests: 10, authMaxRequests: 1, windowMs: 1000 });
    const req = { socket: { remoteAddress: '127.0.0.1' }, headers: {} };
    const ip = limiter.getClientIP(req);

    const res1 = limiter.checkLimit(ip, true);
    assert.equal(res1.allowed, true);

    const res2 = limiter.checkLimit(ip, true);
    assert.equal(res2.allowed, false);
});

test("Server rate limiting and auth protection integration test", async () => {
    const server = createServer({ maxRequests: 100, authMaxRequests: 10, windowMs: 60000 });
    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;
    const baseUrl = `http://127.0.0.1:${port}`;

    // Test normal endpoint
    let res = await fetch(`${baseUrl}/api/data`);
    assert.equal(res.status, 200);
    assert.ok(res.headers.get('x-ratelimit-limit'));
    assert.ok(res.headers.get('x-ratelimit-remaining'));

    // Test auth endpoint rate limit
    res = await fetch(`${baseUrl}/api/auth/login`, { method: 'POST' });
    assert.equal(res.status, 200);

    // Test abuse detection
    const abuseRes = await fetch(`${baseUrl}/api/notfound?path=..%2f..%2fetc%2fpasswd`, {
        headers: { 'user-agent': 'suspicious-bot' }
    });
    assert.equal(abuseRes.status, 403);

    await new Promise((resolve) => server.close(resolve));
});

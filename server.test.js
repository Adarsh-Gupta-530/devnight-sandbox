const assert = require("node:assert/strict");
const test = require("node:test");
const http = require("node:http");
const { createServer } = require("./server");

test("graceful shutdown stops accepting new requests and waits for active ones", async () => {
    let dbClosed = false;
    const mockDb = {
        close: async () => {
            dbClosed = true;
        }
    };

    const { server, gracefulShutdown } = createServer(0, mockDb);

    await new Promise((resolve) => server.listen(0, resolve));
    const port = server.address().port;

    // Make a request
    let responseStatus = 0;
    const reqPromise = new Promise((resolve) => {
        http.get(`http://localhost:${port}`, (res) => {
            responseStatus = res.statusCode;
            res.on("data", () => {});
            res.on("end", resolve);
        }).on("error", (err) => {
            console.error("Req 1 error:", err.message);
            resolve();
        });
    });

    // Give it a moment to register active request
    await new Promise((r) => setTimeout(r, 20));

    // Initiate graceful shutdown while request is active
    const shutdownPromise = gracefulShutdown("SIGTERM", 2000);

    // Try making a new request during shutdown
    const newReqStatus = await new Promise((resolve) => {
        http.get(`http://localhost:${port}`, (res) => {
            resolve(res.statusCode);
            res.on("data", () => {});
        }).on("error", () => {
            resolve(503);
        });
    });

    await reqPromise;
    await shutdownPromise;

    assert.equal(responseStatus, 200, "Active request should complete successfully");
    assert.equal(newReqStatus, 503, "New requests during shutdown should be rejected or refused");
    assert.equal(dbClosed, true, "Database connections should be closed");
});

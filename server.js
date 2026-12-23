const http = require("node:http");

function createServer(port = 0, db = { close: async () => {} }) {
    let activeRequests = 0;
    let isShuttingDown = false;

    const server = http.createServer((req, res) => {
        if (isShuttingDown) {
            res.writeHead(503, { "Connection": "close" });
            res.end("Server is shutting down");
            return;
        }

        activeRequests++;
        const timer = setTimeout(() => {
            res.writeHead(200, { "Content-Type": "text/plain" });
            res.end("Hello World");
            activeRequests--;
        }, 10);

        req.on("close", () => {
            // handle premature close if needed
        });
    });

    function gracefulShutdown(signal = "SIGTERM", timeoutMs = 5000) {
        if (isShuttingDown) return Promise.resolve();
        isShuttingDown = true;
        console.log(`Received ${signal}. Starting graceful shutdown...`);

        return new Promise((resolve) => {
            // Stop accepting new connections
            server.close(async () => {
                console.log("HTTP server closed. Closing database connections and active resources...");
                try {
                    await db.close();
                } catch (err) {
                    console.error("Error closing database:", err);
                }
                console.log("Graceful shutdown complete.");
                resolve();
            });

            // Force timeout in case active requests take too long
            const forceTimer = setTimeout(() => {
                console.warn("Forcing shutdown after timeout.");
                resolve();
            }, timeoutMs);

            // Wait until active requests drain
            const interval = setInterval(() => {
                if (activeRequests === 0) {
                    clearInterval(interval);
                    clearTimeout(forceTimer);
                }
            }, 50);
        });
    }

    return { server, gracefulShutdown, getActiveRequests: () => activeRequests };
}

module.exports = { createServer };

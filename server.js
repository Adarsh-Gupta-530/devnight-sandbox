const http = require('node:http');
const url = require('node:url');

// Simple in-memory rate limiter and abuse protection implementation
class RateLimiter {
    constructor(options = {}) {
        this.windowMs = options.windowMs || 60 * 1000; // 1 minute default
        this.maxRequests = options.maxRequests || 100; // general max requests per window
        this.authMaxRequests = options.authMaxRequests || 5; // stricter auth max requests per window
        this.blockDurationMs = options.blockDurationMs || 15 * 60 * 1000; // 15 minutes block for abuse
        
        this.requests = new Map(); // IP -> array of timestamps
        this.blockedIPs = new Map(); // IP -> block expiry timestamp
        this.suspiciousIPs = new Map(); // IP -> count of suspicious hits / score
    }

    getClientIP(req) {
        const forwarded = req.headers['x-forwarded-for'];
        if (forwarded) {
            return forwarded.split(',')[0].trim();
        }
        return req.socket.remoteAddress || '127.0.0.1';
    }

    isBlocked(ip) {
        const blockExpiry = this.blockedIPs.get(ip);
        if (blockExpiry) {
            if (Date.now() < blockExpiry) {
                return true;
            } else {
                this.blockedIPs.delete(ip);
            }
        }
        return false;
    }

    recordSuspicious(ip) {
        const count = (this.suspiciousIPs.get(ip) || 0) + 1;
        this.suspiciousIPs.set(ip, count);
        if (count >= 10) {
            // Block for abuse after 10 suspicious requests
            this.blockedIPs.set(ip, Date.now() + this.blockDurationMs);
        }
    }

    checkLimit(ip, isAuth = false) {
        const now = Date.now();
        if (this.isBlocked(ip)) {
            return { allowed: false, blocked: true, retryAfter: Math.ceil(this.blockDurationMs / 1000) };
        }

        const windowStart = now - this.windowMs;
        let timestamps = this.requests.get(ip) || [];
        
        // Filter out old timestamps outside the current window
        timestamps = timestamps.filter(t => t > windowStart);

        const limit = isAuth ? this.authMaxRequests : this.maxRequests;

        if (timestamps.length >= limit) {
            const oldestInWindow = timestamps[0];
            const retryAfter = Math.ceil((oldestInWindow + this.windowMs - now) / 1000);
            return { allowed: false, blocked: false, retryAfter: Math.max(1, retryAfter) };
        }

        timestamps.push(now);
        this.requests.set(ip, timestamps);
        return { allowed: true, remaining: limit - timestamps.length };
    }
}

// Global default limiter instance
const defaultLimiter = new RateLimiter();

function handleRequest(req, res, customLimiter = defaultLimiter) {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const ip = customLimiter.getClientIP(req);

    // Abuse detection: check for malformed or suspicious payloads/paths or rapid requests
    if (pathname.includes('..') || pathname.includes('%2e%2e') || req.headers['user-agent'] === 'suspicious-bot') {
        customLimiter.recordSuspicious(ip);
        res.writeHead(403, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Access denied: Suspicious activity detected' }));
        return;
    }

    const isAuth = pathname.startsWith('/api/auth');
    const limitResult = customLimiter.checkLimit(ip, isAuth);

    if (!limitResult.allowed) {
        res.setHeader('Retry-After', limitResult.retryAfter);
        res.setHeader('X-RateLimit-Reset', Math.ceil(Date.now() / 1000) + limitResult.retryAfter);
        const statusCode = limitResult.blocked ? 403 : 429;
        res.writeHead(statusCode, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
            error: limitResult.blocked ? 'IP blocked due to abuse' : 'Too Many Requests',
            retryAfter: limitResult.retryAfter
        }));
        return;
    }

    // Normal response headers
    res.setHeader('X-RateLimit-Limit', isAuth ? customLimiter.authMaxRequests : customLimiter.maxRequests);
    res.setHeader('X-RateLimit-Remaining', limitResult.remaining);

    if (pathname === '/api/auth/login' && req.method === 'POST') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, message: 'Authenticated successfully' }));
    } else if (pathname === '/api/data') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ data: [1, 2, 3] }));
    } else {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Not Found' }));
    }
}

function createServer(options = {}) {
    const limiterInstance = new RateLimiter(options);
    return http.createServer((req, res) => handleRequest(req, res, limiterInstance));
}

module.exports = { RateLimiter, createServer, handleRequest };

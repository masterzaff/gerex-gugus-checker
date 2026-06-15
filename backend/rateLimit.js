// Simple in-memory rate limiter: max requests per IP within a time window

const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 20;

const hits = new Map();

// Periodically clear out stale entries so the map doesn't grow forever
setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of hits) {
        if (now - entry.start > WINDOW_MS) hits.delete(ip);
    }
}, WINDOW_MS).unref();

function getClientIp(req) {
    // Cloudflare sets this to the real visitor IP; cloudflared proxies
    // everything through localhost, so req.ip alone isn't useful.
    return req.headers["cf-connecting-ip"] || req.ip;
}

function rateLimit(req, res, next) {
    const ip = getClientIp(req);
    const now = Date.now();

    const entry = hits.get(ip);
    if (!entry || now - entry.start > WINDOW_MS) {
        hits.set(ip, { start: now, count: 1 });
        return next();
    }

    entry.count += 1;
    if (entry.count > MAX_REQUESTS) {
        return res.status(429).json({
            status: "error",
            message: "Terlalu banyak request. Silakan coba lagi dalam 1 menit.",
            code: 429,
        });
    }

    next();
}

module.exports = rateLimit;

// Small in-memory rate limiter (no extra dependency).
// Good enough for a single Node process; use a shared store if you ever run
// several server instances behind a load balancer.

function createRateLimiter({ windowMs, max, message, keyFn }) {
    const hits = new Map();

    const sweep = setInterval(() => {
        const now = Date.now();
        for (const [key, entry] of hits) {
            if (entry.resetAt <= now) hits.delete(key);
        }
    }, Math.max(windowMs, 60_000));
    sweep.unref?.();

    return function rateLimit(req, res, next) {
        const key = keyFn ? keyFn(req) : req.ip || "unknown";
        const now = Date.now();
        let entry = hits.get(key);

        if (!entry || entry.resetAt <= now) {
            entry = { count: 0, resetAt: now + windowMs };
            hits.set(key, entry);
        }

        entry.count += 1;

        if (entry.count > max) {
            const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
            res.set("Retry-After", String(retryAfter));
            return res.status(429).json({
                success: false,
                message: message || "Too many requests. Please wait a moment and try again.",
                retryAfter,
            });
        }

        return next();
    };
}

module.exports = { createRateLimiter };

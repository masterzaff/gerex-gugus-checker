const WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS = 20;

const hits = new Map();

function rateLimit(req, res, next) {
  const ip = req.ip;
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

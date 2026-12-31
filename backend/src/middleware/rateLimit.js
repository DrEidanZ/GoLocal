// Small in-memory limit per signed-in user. It protects the shared free AI
// quota and resets when the server restarts.
const rateLimit = ({ limit, windowMs, message }) => {
  const requests = new Map();

  return (req, res, next) => {
    const now = Date.now();

    for (const [userId, times] of requests) {
      if (now - times[times.length - 1] >= windowMs) requests.delete(userId);
    }

    const recent = (requests.get(req.user.id) || []).filter(
      (time) => now - time < windowMs
    );

    if (recent.length >= limit) {
      return res.status(429).json({ message });
    }

    requests.set(req.user.id, [...recent, now]);
    return next();
  };
};

module.exports = rateLimit;

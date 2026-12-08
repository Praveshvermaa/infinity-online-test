
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

const verifyRequestOrigin = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const origin = req.get("origin");
  const allowedOrigin =
    process.env.CLIENT_URL || "http://localhost:5173";

  if (origin && origin !== allowedOrigin) {
    return res.status(403).json({
      success: false,
      message: "Request origin is not allowed.",
    });
  }

  next();
};

module.exports = { verifyRequestOrigin };


const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    const cookieName = process.env.COOKIE_NAME || "infinity_token";
    const token = req.cookies?.[cookieName];

    if (!token) {
      return res.status(401).json({
        message: "Please log in to continue.",
      });
    }

    let payload;

    try {
      payload = jwt.verify(token, process.env.JWT_SECRET);
    } catch (error) {
      return res.status(401).json({
        message: "Your session is invalid or has expired.",
      });
    }

    const user = await User.findById(payload.id).select(
      "_id name email role"
    );

    if (!user) {
      return res.status(401).json({
        message: "User account no longer exists.",
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(500).json({
      message: error.message,
    });
  }
};

const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      message: "Administrator access required.",
    });
  }

  next();
};

module.exports = { protect, adminOnly };


const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/authRoutes");
const questionRoutes = require("./routes/questionRoutes");
const attemptRoutes = require("./routes/attemptRoutes");
const historyRoutes = require("./routes/historyRoutes");

const { notFound, errorHandler } = require("./middleware/errorMiddleware");
const { verifyRequestOrigin } = require("./middleware/originMiddleware");

const app = express();

const allowedOrigin = process.env.CLIENT_URL || "http://localhost:5173";

app.set("trust proxy", 1);

app.use(helmet());

app.use(cors({
  origin: allowedOrigin,
  credentials: true,
}));

app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());
app.use(verifyRequestOrigin);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ success: true, message: "API is healthy" });
});

setInterval(async () => {
  try {
    await fetch("https://infinity-online-test.onrender.com/api/health");
    console.log("Backend self-ping successful");
  } catch (error) {
    console.error("Backend self-ping failed:", error.message);
  }
}, 10 * 60 * 1000);

// Authentication rate limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/questions", questionRoutes);
app.use("/api/attempts", attemptRoutes);
app.use("/api/history", historyRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

module.exports = app;

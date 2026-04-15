require("dotenv").config();

const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

require("./fetch_Vl_to_day_Excel");

// =====================
// CONFIG & UTILITIES
// =====================
const { setupSecurityHeaders } = require("./middleware/security");
const { ensureFolders, initializeDataFiles } = require("./utils/database");
const {
  usersPath,
  trafficPath,
  dataPath,
  notesFolder,
  inventaireFolder,
  bulletinFolder,
} = require("./config/paths");

// =====================
// ROUTES
// =====================
const { authMiddleware } = require("./middleware/auth");
const authRoutes = require("./routes/auth");
const fundsRoutes = require("./routes/funds");
const vlsRoutes = require("./routes/vls");
const uploadRoutes = require("./routes/upload");
const trafficRoutes = require("./routes/traffic");

// =====================
// APP
// =====================
const app = express();

// =====================
// ENV
// =====================
const PORT = process.env.PORT || 5000;
const SECRET_KEY = process.env.SECRET_KEY;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

if (!SECRET_KEY) {
  console.error("❌ SECRET_KEY is missing in .env");
  process.exit(1);
}

// =====================
// SECURITY HEADERS
// =====================
setupSecurityHeaders(app);

// =====================
// BODY PARSER
// =====================
app.use(express.json({ limit: "10kb" }));

// =====================
// CORS CONFIGURATION
// =====================
const allowedOrigins = CORS_ORIGIN.split(",").map((o) => o.trim());

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (
        allowedOrigins.includes("*") ||
        allowedOrigins.includes(origin)
      ) {
        return callback(null, true);
      }

      console.warn("❌ CORS blocked:", origin);
      return callback(new Error("CORS not allowed"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// =====================
// RATE LIMITING
// =====================

// 🔥 GLOBAL limiter (light)
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
  })
);

// 🔐 STRICT limiter for auth only
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
});

// =====================
// STATIC FILES
// =====================
app.use("/data", express.static(dataPath));

// =====================
// INIT SYSTEM
// =====================
initializeDataFiles([trafficPath]);
ensureFolders([notesFolder, inventaireFolder, bulletinFolder]);

// =====================
// ROUTES STRUCTURE
// =====================

// 🔓 PUBLIC ROUTES
app.use("/auth", authLimiter, authRoutes);

// 🔐 PROTECTED ROUTES (you must have authMiddleware inside routes OR here)
app.use("/vls", vlsRoutes);
app.use("/funds", fundsRoutes);
app.use("/upload", authMiddleware, uploadRoutes);
app.use("/traffic", trafficRoutes); // Individual routes inside traffic.js handle their own protection

// =====================
// HEALTH CHECK
// =====================
app.get("/", (req, res) => {
  res.json({
    status: "OK",
    message: "API running 🚀",
  });
});

// =====================
// 404 HANDLER
// =====================
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// =====================
// ERROR HANDLER
// =====================
app.use((err, req, res, next) => {
  console.error("❌ Error:", err.message);
  res.status(500).json({ message: "Internal server error" });
});

// =====================
// START SERVER
// =====================
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Server running on http://0.0.0.0:${PORT}`);
  console.log(`🔐 CORS: ${CORS_ORIGIN}`);
  console.log(`📁 Data: ${dataPath}`);
});

module.exports = app;

const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");

const { errorHandler } = require("./middleware/error.middleware");

const authRoutes = require("./routes/auth.routes");
const adminBootstrapRoutes = require("./routes/adminBootstrap.routes");
const adminUsersRoutes = require("./routes/adminUsers.routes");
const jobsRoutes = require("./routes/jobs.routes");
const adminUsersListRoutes = require("./routes/adminUsersList.routes");
const app = express();

app.use(helmet());
app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  })
);
app.use(morgan("dev"));

//  body parsers MUST be before routes
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

app.use(cookieParser());

app.get("/api/health", (req, res) => {
  res.json({ ok: true, service: "opspulse-backend", time: new Date().toISOString() });
});

//  routes after parsers
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminBootstrapRoutes);
app.use("/api/admin", adminUsersRoutes);
app.use("/api/jobs", jobsRoutes);
app.use("/api/admin", adminUsersListRoutes);
app.use(errorHandler);

module.exports = { app };
const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  requestOtpController,
  verifyOtpController,
  refreshController,
  logoutController,
  meController,
} = require("../controllers/auth.controller");

const { auth } = require("../middleware/auth.middleware");

const router = express.Router();

const otpLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
});

router.post("/request-otp", otpLimiter, requestOtpController);
router.post("/verify-otp", otpLimiter, verifyOtpController);
router.post("/refresh", refreshController);
router.post("/logout", logoutController);

// protected
router.get("/me", auth(true), meController);

module.exports = router;
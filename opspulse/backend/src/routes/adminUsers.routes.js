const express = require("express");
const { inviteUserController } = require("../controllers/adminUsers.controller");
const { auth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/rbac.middleware");

const router = express.Router();

router.post("/users/invite", auth(true), requireRole("admin"), inviteUserController);

module.exports = router;
const express = require("express");
const { auth } = require("../middleware/auth.middleware");
const { requireRole } = require("../middleware/rbac.middleware");
const { listOrgUsersController } = require("../controllers/adminUsersList.controller");

const router = express.Router();

router.get("/users", auth(true), requireRole("admin"), listOrgUsersController);

module.exports = router;
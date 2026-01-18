const express = require("express");
const { bootstrapAdminController } = require("../controllers/adminBootstrap.controller");

const router = express.Router();

router.post("/bootstrap", bootstrapAdminController);

module.exports = router;
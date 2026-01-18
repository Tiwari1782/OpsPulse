const jwt = require("jsonwebtoken");
const { env } = require("../config/env");

function auth(required = true) {
  return (req, res, next) => {
    const header = req.headers.authorization || "";
    const [type, token] = header.split(" ");

    if (!token || type !== "Bearer") {
      if (!required) return next();
      return res.status(401).json({ error: { message: "Missing Bearer token" } });
    }

    try {
      const payload = jwt.verify(token, env.JWT_ACCESS_SECRET);
      req.user = {
        id: payload.sub,
        role: payload.role,
        orgId: payload.orgId,
      };
      next();
    } catch (e) {
      return res.status(401).json({ error: { message: "Invalid or expired token" } });
    }
  };
}

module.exports = { auth };
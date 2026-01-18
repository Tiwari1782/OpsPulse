function mustGet(name) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var: ${name}`);
  return v;
}

const env = {
  NODE_ENV: process.env.NODE_ENV || "development",
  PORT: Number(process.env.PORT || 8080),
  MONGODB_URI: mustGet("MONGODB_URI"),

  JWT_ACCESS_SECRET: mustGet("JWT_ACCESS_SECRET"),
  JWT_REFRESH_SECRET: mustGet("JWT_REFRESH_SECRET"),

  COOKIE_NAME: process.env.COOKIE_NAME || "opspulse_rt",

  MSG91_AUTH_KEY: process.env.MSG91_AUTH_KEY || "",
  MSG91_SENDER_ID: process.env.MSG91_SENDER_ID || "",
  MSG91_DLT_TEMPLATE_ID: process.env.MSG91_DLT_TEMPLATE_ID || "",

  OPENAI_API_KEY: process.env.OPENAI_API_KEY || "",
  OPENAI_MODEL: process.env.OPENAI_MODEL || "gpt-4o-mini",
};

module.exports = { env };
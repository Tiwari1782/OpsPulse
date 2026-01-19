const Org = require("../models/Org.model");

async function getOrgBySlugOrThrow(slug) {
  const orgSlug = String(slug || "").trim().toLowerCase();
  if (!orgSlug) {
    const err = new Error("orgSlug required");
    err.statusCode = 400;
    throw err;
  }

  const org = await Org.findOne({ slug: orgSlug }).select("_id name slug");
  if (!org) {
    const err = new Error("Organization not found");
    err.statusCode = 404;
    throw err;
  }
  return org;
}

module.exports = { getOrgBySlugOrThrow };
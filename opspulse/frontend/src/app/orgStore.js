const KEY = "opspulse_org_slug";

export function getStoredOrgSlug() {
  return localStorage.getItem(KEY) || "";
}

export function storeOrgSlug(slug) {
  localStorage.setItem(KEY, String(slug || "").trim().toLowerCase());
}

export function clearOrgSlug() {
  localStorage.removeItem(KEY);
}
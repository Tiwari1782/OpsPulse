const KEY = "opspulse_access_token";

export function getStoredAccessToken() {
  return localStorage.getItem(KEY);
}

export function storeAccessToken(token) {
  localStorage.setItem(KEY, token);
}

export function clearAccessToken() {
  localStorage.removeItem(KEY);
}
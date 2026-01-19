import { api } from "../../app/apiClient";

export async function requestOtp({ orgSlug, channel, identifier }) {
  const { data } = await api.post("/auth/request-otp", { orgSlug, channel, identifier });
  return data;
}

export async function verifyOtp({ orgSlug, channel, identifier, otp }) {
  const { data } = await api.post("/auth/verify-otp", { orgSlug, channel, identifier, otp });
  return data;
}

export async function refreshAccessToken() {
  const { data } = await api.post("/auth/refresh");
  return data;
}

export async function getMe() {
  const { data } = await api.get("/auth/me");
  return data;
}
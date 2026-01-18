import { api } from "../../app/apiClient";

export async function requestOtp({ channel, identifier }) {
  const { data } = await api.post("/auth/request-otp", { channel, identifier });
  return data;
}

export async function verifyOtp({ channel, identifier, otp }) {
  const { data } = await api.post("/auth/verify-otp", { channel, identifier, otp });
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
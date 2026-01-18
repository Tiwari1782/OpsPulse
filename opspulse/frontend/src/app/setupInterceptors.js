import { api, setAccessToken } from "./apiClient";
import { refreshAccessToken } from "../features/auth/auth.api";
import { storeAccessToken, clearAccessToken } from "./tokenStore";

let isRefreshing = false;
let queue = [];

function processQueue(error, token = null) {
  queue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  queue = [];
}

export function setupInterceptors() {
  api.interceptors.response.use(
    (res) => res,
    async (error) => {
      const original = error.config;
      const status = error.response?.status;

      // only attempt refresh once per request
      if (status === 401 && !original._retry) {
        original._retry = true;

        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            queue.push({ resolve, reject });
          }).then((token) => {
            setAccessToken(token);
            original.headers.Authorization = `Bearer ${token}`;
            return api(original);
          });
        }

        isRefreshing = true;
        try {
          const data = await refreshAccessToken();
          const newToken = data.accessToken;

          storeAccessToken(newToken);
          setAccessToken(newToken);

          processQueue(null, newToken);
          return api(original);
        } catch (refreshErr) {
          processQueue(refreshErr, null);
          clearAccessToken();
          setAccessToken(null);
          return Promise.reject(refreshErr);
        } finally {
          isRefreshing = false;
        }
      }

      return Promise.reject(error);
    }
  );
}
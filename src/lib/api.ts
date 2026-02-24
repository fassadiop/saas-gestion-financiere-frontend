// src/lib/api.ts
import axios, { AxiosError, InternalAxiosRequestConfig } from "axios";

const api = axios.create({
  baseURL:
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:8000/api/v1",
  withCredentials: false,
});

/* --------------------------------------
   UTILS
---------------------------------------*/
const logoutAndRedirect = () => {
  if (typeof window !== "undefined") {
    localStorage.clear();
    window.location.href = "/login";
  }
};

/* --------------------------------------
   REQUEST INTERCEPTOR — JWT ACCESS
---------------------------------------*/
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    if (typeof window !== "undefined") {
      const accessToken =
        localStorage.getItem("access_token");

      if (accessToken) {
        config.headers =
          config.headers ?? {};
        config.headers.Authorization =
          `Bearer ${accessToken}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* --------------------------------------
   RESPONSE INTERCEPTOR — AUTO REFRESH
---------------------------------------*/
let isRefreshing = false;
let failedQueue: {
  resolve: (token: string) => void;
  reject: (err: unknown) => void;
}[] = [];

const processQueue = (
  error: unknown,
  token: string | null = null
) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token as string);
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => {
    // 🔄 activité utilisateur détectée
    if (typeof window !== "undefined") {
      localStorage.setItem(
        "last_activity_at",
        Date.now().toString()
      );
    }
    return response;
  },
  async (error: AxiosError) => {
    const originalRequest =
      error.config as
        | (InternalAxiosRequestConfig & {
            _retry?: boolean;
          })
        | undefined;

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry
    ) {
      originalRequest._retry = true;

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({
            resolve,
            reject,
          });
        }).then((token) => {
          originalRequest.headers =
            originalRequest.headers ?? {};
          originalRequest.headers.Authorization =
            `Bearer ${token}`;
          return api(originalRequest);
        });
      }

      isRefreshing = true;

      try {
        const refreshToken =
          typeof window !== "undefined"
            ? localStorage.getItem("refresh_token")
            : null;

        if (!refreshToken) {
          logoutAndRedirect();
          return Promise.reject(error);
        }

        // ⏱️ contrôle inactivité
        const lastActivity =
          localStorage.getItem("last_activity_at");

        if (lastActivity) {
          const inactiveMs =
            Date.now() - Number(lastActivity);
          const MAX_INACTIVITY =
            5 * 60 * 1000; // 5 minutes

          if (inactiveMs > MAX_INACTIVITY) {
            logoutAndRedirect();
            return Promise.reject(error);
          }
        }

        const res = await axios.post(
          `${api.defaults.baseURL}/auth/refresh/`,
          { refresh: refreshToken }
        );

        const newAccess = res.data.access;
        if (!newAccess) {
          throw new Error("No access token");
        }

        localStorage.setItem(
          "access_token",
          newAccess
        );

        api.defaults.headers.common.Authorization =
          `Bearer ${newAccess}`;

        processQueue(null, newAccess);

        originalRequest.headers =
          originalRequest.headers ?? {};
        originalRequest.headers.Authorization =
          `Bearer ${newAccess}`;

        return api(originalRequest);
      } catch (err) {
        processQueue(err, null);
        logoutAndRedirect();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;

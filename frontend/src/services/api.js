import axios from "axios";

const API_URL = import.meta.env.VITE_API_URL || "/api";

// Access token lives only in memory and is therefore isolated to this browser
// window. The refresh token is kept in sessionStorage by AuthContext, which
// is also isolated per window/tab. This allows different windows to log in as
// different users on the same origin.
let accessToken = null;
export const setAccessToken = (token) => {
  accessToken = token;
};
export const getAccessToken = () => accessToken;

// Called by AuthContext once, so this module can trigger a logout (e.g. when
// the refresh token itself has expired/been revoked) without importing React
// state directly here.
let onAuthFailure = () => {};
export const registerAuthFailureHandler = (handler) => {
  onAuthFailure = handler;
};

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15000,
  // FIX: required so the browser sends/receives the httpOnly refresh-token
  // cookie on cross-origin requests (frontend and backend run on different
  // ports/domains in this setup).
  withCredentials: true,
});

// Request interceptor — attach the in-memory access token
api.interceptors.request.use(
  (config) => {
    if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
    return config;
  },
  (error) => Promise.reject(error),
);

// A separate, bare axios instance for the refresh call itself — using `api`
// here would recursively trigger this same response interceptor.
const refreshClient = axios.create({ baseURL: API_URL });

const getRefreshToken = () => sessionStorage.getItem("refreshToken");
const storeRefreshToken = (token) => {
  if (token) sessionStorage.setItem("refreshToken", token);
};

let refreshInFlight = null;

// Response interceptor — on a 401, try ONE silent refresh using the httpOnly
// cookie, retry the original request with the new access token, and only
// force a logout if the refresh itself fails (i.e. the session is truly gone).
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isAuthEndpoint =
      originalRequest?.url?.includes("/auth/login") ||
      originalRequest?.url?.includes("/auth/register") ||
      originalRequest?.url?.includes("/auth/refresh");

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;
      try {
        // De-dupe concurrent 401s (e.g. 3 widgets firing requests at once)
        // into a single refresh call instead of racing multiple refreshes.
        const refreshToken = getRefreshToken();
        if (!refreshToken) throw new Error("No window session refresh token");
        refreshInFlight =
          refreshInFlight ||
          refreshClient.post("/auth/refresh", { refreshToken });
        const { data } = await refreshInFlight;
        storeRefreshToken(data.refreshToken);
        refreshInFlight = null;

        setAccessToken(data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        refreshInFlight = null;
        setAccessToken(null);
        onAuthFailure();
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  getMe: () => api.get("/auth/me"),
  updatePassword: (data) => api.put("/auth/update-password", data),
  // Refresh token is supplied by this window's sessionStorage, not a shared cookie.
  refresh: () =>
    refreshClient.post("/auth/refresh", { refreshToken: getRefreshToken() }),
  logout: () => api.post("/auth/logout"),
  logoutAll: () => api.post("/auth/logout-all"),
  forgotPassword: (data) => api.post("/auth/forgot-password", data),
  resetPassword: (data) => api.post("/auth/reset-password", data),
};

// ─── Users ───────────────────────────────────────────────────────────────────
export const userAPI = {
  getAll: (params) => api.get("/users", { params }),
  getById: (id) => api.get(`/users/${id}`),
  updateProfile: (data) => api.put("/users/profile", data),
  toggleStatus: (id) => api.put(`/users/${id}/toggle-status`),
  delete: (id) => api.delete(`/users/${id}`),
  getStats: () => api.get("/users/stats"),
};

// ─── Doctors ─────────────────────────────────────────────────────────────────
export const doctorAPI = {
  getAll: (params) => api.get("/doctors", { params }),
  getById: (id) => api.get(`/doctors/${id}`),
  getMyProfile: () => api.get("/doctors/profile/me"),
  updateProfile: (data) => api.put("/doctors/profile", data),
  updateByAdmin: (id, data) => api.put(`/doctors/${id}`, data),
  getMyStats: () => api.get("/doctors/stats/me"),
};

// ─── Patients ────────────────────────────────────────────────────────────────
export const patientAPI = {
  getAll: (params) => api.get("/patients", { params }),
  getById: (id) => api.get(`/patients/${id}`),
  getMyProfile: () => api.get("/patients/profile/me"),
  updateProfile: (data) => api.put("/patients/profile", data),
  addMedicalHistory: (data) => api.post("/patients/medical-history", data),
  getMyStats: () => api.get("/patients/stats/me"),
};

// ─── Appointments ─────────────────────────────────────────────────────────────
export const appointmentAPI = {
  book: (data) => api.post("/appointments", data),
  getAll: (params) => api.get("/appointments", { params }),
  getMy: (params) => api.get("/appointments/my", { params }),
  getDoctorAppts: (params) => api.get("/appointments/doctor", { params }),
  getById: (id) => api.get(`/appointments/${id}`),
  updateStatus: (id, data) => api.put(`/appointments/${id}/status`, data),
  cancel: (id) => api.put(`/appointments/${id}/cancel`),
  getStats: () => api.get("/appointments/stats"),
};

export default api;

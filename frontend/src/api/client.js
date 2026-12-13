import axios from "axios";

const TOKEN_KEY = "stubly_token";
const USER_KEY = "stubly_user";

export const storage = {
  getToken: () => localStorage.getItem(TOKEN_KEY),
  getUser: () => {
    try {
      return JSON.parse(localStorage.getItem(USER_KEY));
    } catch {
      return null;
    }
  },
  save: (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },
  clear: () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },
};

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000/api",
});

// Attach the JWT to every request.
api.interceptors.request.use((config) => {
  const token = storage.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// An expired/invalid token on a protected call logs the user out.
api.interceptors.response.use(
  (res) => res,
  (error) => {
    const isAuthCall = error.config?.url?.includes("/auth/login");
    if (error.response?.status === 401 && !isAuthCall && storage.getToken()) {
      storage.clear();
      window.dispatchEvent(new Event("auth:expired"));
    }
    return Promise.reject(error);
  }
);

/** Pull a readable message out of any API/network error. */
export function errorMessage(error) {
  return (
    error.response?.data?.error ||
    (error.request && !error.response ? "Cannot reach the server. Is the backend running?" : null) ||
    "Something went wrong. Please try again."
  );
}

export const authApi = {
  register: (data) => api.post("/auth/register", data).then((r) => r.data),
  login: (data) => api.post("/auth/login", data).then((r) => r.data),
  updateProfile: (name) => api.patch("/auth/me", { name }).then((r) => r.data),
  changePassword: (current_password, new_password) =>
    api.post("/auth/change-password", { current_password, new_password }).then((r) => r.data),
};

export const eventsApi = {
  list: () => api.get("/events").then((r) => r.data),
  search: (params) => api.get("/events/search", { params }).then((r) => r.data),
  create: (data) => api.post("/events", data).then((r) => r.data),
  update: (id, data) => api.put(`/events/${id}`, data).then((r) => r.data),
  remove: (id) => api.delete(`/events/${id}`),
  addSeats: (id, seats) => api.post(`/events/${id}/add-seats`, { seats }).then((r) => r.data),
  book: (id, tickets) => api.post(`/events/${id}/book`, { tickets }).then((r) => r.data),
};

export const bookingsApi = {
  mine: () => api.get("/bookings/me").then((r) => r.data),
  cancel: (id) => api.post(`/bookings/${id}/cancel`).then((r) => r.data),
};

export default api;

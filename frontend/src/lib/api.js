const configuredApiUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const hostname = window.location.hostname || "localhost";
const protocol = window.location.protocol === "https:" ? "https:" : "http:";

export const API_BASE_URL = (
  configuredApiUrl || `${protocol}//${hostname}:5000`
).replace(/\/+$/, "");

export const getAuthToken = () =>
  localStorage.getItem("golocal-token");

export const getAuthHeaders = (additionalHeaders = {}) => {
  const token = getAuthToken();
  return {
    ...additionalHeaders,
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

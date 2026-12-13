//meta = metadata about current module
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export function apiUrl(path = "") {
  return `${API_BASE_URL}${path}`;
}

export default API_BASE_URL;
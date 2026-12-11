const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

export async function adminApi(path, options = {}) {
  const token = localStorage.getItem("token");
  const response = await fetch(`${API_BASE}/admin${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("The server returned an unreadable response.");
  }
  if (!response.ok || !data.success) {
    throw new Error(data.message || "The administrator request failed.");
  }
  return data;
}

export function queryString(values) {
  const params = new URLSearchParams();
  Object.entries(values).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });
  const encoded = params.toString();
  return encoded ? `?${encoded}` : "";
}

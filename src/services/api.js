import { apiUrl } from "./apiConfig";

export async function apiRequest(path, options = {}) {
  const token = localStorage.getItem("token");
  const response = await fetch(apiUrl(path), {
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
  if (!response.ok || !data.success) throw new Error(data.message || "The request failed.");
  return data;
}

export const reviewApi = {
  provider(providerId, page = 1) { return apiRequest(`/reviews/provider/${providerId}?page=${page}&limit=5`); },
  mine() { return apiRequest("/reviews/my-reviews?limit=50"); },
  create(payload) { return apiRequest("/reviews", { method: "POST", body: JSON.stringify(payload) }); },
  update(reviewId, payload) { return apiRequest(`/reviews/${reviewId}`, { method: "PUT", body: JSON.stringify(payload) }); },
};

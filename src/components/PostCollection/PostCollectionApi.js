const API_BASE = import.meta.env.VITE_API_BASE_URL || "https://backend-olp.vercel.app";
const API = `${API_BASE}/post-collection`;

async function request(path, { user, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body) headers.set("Content-Type", "application/json");
  if (user) headers.set("Authorization", `Bearer ${await user.getIdToken()}`);

  const response = await fetch(`${API}${path}`, { ...options, headers });
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Post Collection request failed.");
  return data;
}

export const getPublicPosts = (category) =>
  request(`/posts${category ? `?category=${encodeURIComponent(category)}` : ""}`);

export const getMyPosts = (user) => request("/my-posts", { user });
export const getPost = (id, user) => request(`/posts/${id}`, { user });
export const extractPost = (sourceText, user) =>
  request("/extract", {
    user,
    method: "POST",
    body: JSON.stringify({ sourceText }),
  });
export const savePost = (post, user) =>
  request("/posts", { user, method: "POST", body: JSON.stringify(post) });
export const updatePost = (id, post, user) =>
  request(`/posts/${id}`, {
    user,
    method: "PATCH",
    body: JSON.stringify(post),
  });
export const deletePost = (id, user) =>
  request(`/posts/${id}`, { user, method: "DELETE" });

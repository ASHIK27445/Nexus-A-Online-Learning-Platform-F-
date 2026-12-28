const API_BASE = import.meta.env.VITE_API_BASE_URL || "https://backend-olp.vercel.app";
const API = `${API_BASE}/messenger-archive`;

async function request(path, { user, ...options } = {}) {
  const headers = new Headers(options.headers || {});
  if (options.body) headers.set("Content-Type", "application/json");
  if (user) headers.set("Authorization", `Bearer ${await user.getIdToken()}`);

  const response = await fetch(`${API}${path}`, { ...options, headers });
  if (response.status === 204) return null;

  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "Messenger Archive request failed.");
  return data;
}

export const getArchiveStatus = (user) => request("/status", { user });
export const getArchivedMessages = (user) => request("/messages", { user });
export const createMessengerLinkCode = (user) =>
  request("/link-code", { user, method: "POST" });
export const unlinkMessenger = (user) =>
  request("/link", { user, method: "DELETE" });

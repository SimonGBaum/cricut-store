// Tiny helpers for calling our Express API with fetch. Every page that needs
// data imports from here, so all requests send and receive JSON the same way.

async function request(path, options) {
  const response = await fetch(path, {
    ...options,
    // Send cookies with every request (Phase 2 login sessions need this).
    credentials: "include",
  });

  // Some responses may have no body, so don't assume JSON is there.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Our API always sends errors as { error: "message" }.
    throw new Error(data?.error || `Request failed (${response.status})`);
  }
  return data;
}

// Example: const products = await apiGet("/api/products");
export function apiGet(path) {
  return request(path, { method: "GET" });
}

// Example: await apiSend("/api/auth/login", "POST", { email, password });
export function apiSend(path, method, body) {
  return request(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

// Sends files (#87). Put them in a FormData first, e.g.
// formData.append("photos", file). There's no Content-Type header on
// purpose: the browser sets multipart/form-data itself, along with the
// marker that separates one file from the next.
// Example: await apiUpload("/api/admin/photos", formData);
export function apiUpload(path, formData) {
  return request(path, { method: "POST", body: formData });
}

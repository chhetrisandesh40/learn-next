export async function api(url, { method = "GET", body } = {}) {
  const isFormData = body instanceof FormData;

  const res = await fetch(url, {
    method,
    // For FormData, let the browser set the header
    headers: isFormData ? undefined : { "Content-Type": "application/json" },
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const data = await res.json().catch(() => null);

if (!res.ok) {
    const error = new Error(data?.error || "Something went wrong");
    error.status = res.status;
    error.data = data; // full response body, e.g. { needsVerification: true, email }
    throw error;
  }
  
  return data;
}
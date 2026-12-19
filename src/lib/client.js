export const connected = import.meta.env.VITE_CONNECTED === "1";
export async function api(path, method = "GET", body, key) {
  const res = await fetch("/api/" + path, {
    method,
    cache: "no-store",
    redirect: "error",
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  if (res.status === 204) return undefined;
  const result = await res.json().catch(() => null);
  if (!res.ok || !result)
    throw new Error(result?.error?.message || "ارتباط با سرور برقرار نشد.");
  return result;
}
export function problem(error) {
  return error instanceof Error && /[آ-ی]/.test(error.message)
    ? error.message
    : "ارتباط با سرور برقرار نشد. دوباره تلاش کن.";
}

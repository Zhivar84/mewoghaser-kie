export const connected = import.meta.env.VITE_CONNECTED === "1";
export async function api(path, method = "GET", body, key, signal) {
  const res = await fetch("/api/" + path, {
    method,
    cache: "no-store",
    redirect: "error",
    headers: {
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
      ...(key ? { "Idempotency-Key": key } : {}),
    },
    body: JSON.stringify(body),
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(15000)])
      : AbortSignal.timeout(15000),
  });
  if (res.status === 204) return undefined;
  const result = await res.json().catch(() => null);
  if (!res.ok || !result) {
    const id = res.headers.get("x-request-id");
    const reference =
      res.status >= 500 && /^[a-f0-9-]{36}$/i.test(id)
        ? " کد پیگیری " + id.slice(0, 8)
        : "";
    throw new Error(
      (result?.error?.message || "ارتباط با سرور برقرار نشد.") + reference,
    );
  }
  return result;
}
export function problem(error) {
  return error instanceof Error && /[آ-ی]/.test(error.message)
    ? error.message
    : "ارتباط با سرور برقرار نشد. دوباره تلاش کن.";
}

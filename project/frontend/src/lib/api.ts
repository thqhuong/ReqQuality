export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

let accessToken: string | null = sessionStorage.getItem("reqquality.token");
let sessionVersion = 0;
export function setToken(token: string | null) {
  sessionVersion += 1;
  accessToken = token;
  if (token) sessionStorage.setItem("reqquality.token", token);
  else sessionStorage.removeItem("reqquality.token");
}
export function hasToken() {
  return Boolean(accessToken);
}
export function getSessionVersion() {
  return sessionVersion;
}
declare const __API_BASE_URL__: string;
const baseUrl = (
  typeof __API_BASE_URL__ === "string"
    ? __API_BASE_URL__
    : "http://localhost:4000/api/v1"
).replace(/\/$/, "");

export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const requestSession = getSessionVersion();
  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new ApiError(
      0,
      "Không kết nối được máy chủ. Kiểm tra kết nối rồi thử lại.",
    );
  }
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    // A late failure from a previous session must not invalidate the current one.
    if (response.status === 401 && requestSession === getSessionVersion()) {
      setToken(null);
      window.dispatchEvent(new Event("session-expired"));
    }
    const fallback =
      response.status === 403
        ? "Bạn không có quyền thực hiện thao tác này trong dự án."
        : "Không thể hoàn tất yêu cầu.";
    throw new ApiError(
      response.status,
      Array.isArray(body?.message)
        ? body.message.join(". ")
        : body?.message || fallback,
    );
  }
  if (response.status === 204) return undefined as T;
  const type = response.headers.get("content-type") || "";
  return (
    type.includes("json") ? response.json() : response.text()
  ) as Promise<T>;
}
export const post = <T>(path: string, body: unknown) =>
  api<T>(path, { method: "POST", body: JSON.stringify(body) });
export const patch = <T>(path: string, body: unknown) =>
  api<T>(path, { method: "PATCH", body: JSON.stringify(body) });
export const remove = (path: string) => api<void>(path, { method: "DELETE" });
export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
export function items<T>(data?: Page<T> | T[]): T[] {
  return Array.isArray(data) ? data : data?.items || [];
}
export function queryString(
  values: Record<string, string | number | undefined>,
) {
  const q = new URLSearchParams();
  Object.entries(values).forEach(([k, v]) => {
    if (v !== undefined && v !== "") q.set(k, String(v));
  });
  const encoded = q.toString();
  return encoded ? `?${encoded}` : "";
}

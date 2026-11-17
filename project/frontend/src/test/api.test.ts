import {
  api,
  ApiError,
  hasToken,
  items,
  Page,
  patch,
  post,
  queryString,
  remove,
  setToken,
} from "../lib/api";
import { fetchAllPages } from "../lib/hooks";
import { date, label } from "../lib/domain";

const response = (
  body: unknown,
  status = 200,
  type: string | null = "application/json",
) =>
  ({
    ok: status >= 200 && status < 300,
    status,
    headers: { get: () => type },
    json: jest.fn().mockResolvedValue(body),
    text: jest.fn().mockResolvedValue(body),
  }) as unknown as Response;
beforeEach(() => {
  setToken(null);
  global.fetch = jest.fn();
});
test("persists the session token for the tab, attaches Bearer and preserves caller headers", async () => {
  setToken("test-token");
  expect(hasToken()).toBe(true);
  expect(sessionStorage.getItem("reqquality.token")).toBe("test-token");
  (fetch as jest.Mock).mockResolvedValue(response({ id: 7 }));
  expect(
    await api("/projects", { headers: { "X-Request-ID": "trace" } }),
  ).toEqual({ id: 7 });
  expect(fetch).toHaveBeenCalledWith(
    "http://localhost:4000/api/v1/projects",
    expect.objectContaining({
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer test-token",
        "X-Request-ID": "trace",
      },
    }),
  );
  setToken(null);
  expect(hasToken()).toBe(false);
  expect(sessionStorage.getItem("reqquality.token")).toBeNull();
});
test("writes JSON bodies and handles successful empty deletion", async () => {
  (fetch as jest.Mock)
    .mockResolvedValueOnce(response({ ok: true }))
    .mockResolvedValueOnce(response({ saved: true }))
    .mockResolvedValueOnce(response(null, 204));
  await post("/requirements", { title: "A" });
  await patch("/requirements/id", { expectedRevision: 1 });
  expect(await remove("/links/id")).toBeUndefined();
  expect((fetch as jest.Mock).mock.calls[0][1]).toMatchObject({
    method: "POST",
    body: '{"title":"A"}',
  });
  expect((fetch as jest.Mock).mock.calls[1][1]).toMatchObject({
    method: "PATCH",
    body: '{"expectedRevision":1}',
  });
  expect((fetch as jest.Mock).mock.calls[2][1]).toMatchObject({
    method: "DELETE",
  });
});
test("reports offline failures without pretending an operation succeeded", async () => {
  (fetch as jest.Mock).mockRejectedValue(new TypeError("Failed to fetch"));
  await expect(api("/projects")).rejects.toMatchObject({
    status: 0,
    message: expect.stringContaining("Không kết nối"),
  });
});
test.each([
  [403, "Bạn không có quyền"],
  [500, "Không thể hoàn tất"],
])(
  "uses a useful fallback when HTTP %s has no readable message",
  async (status, expected) => {
    const res = response(null, status);
    (res.json as jest.Mock).mockRejectedValue(new Error("invalid JSON"));
    (fetch as jest.Mock).mockResolvedValue(res);
    await expect(api("/restricted")).rejects.toThrow(expected);
  },
);
test("joins validation errors and preserves revision conflict messages", async () => {
  (fetch as jest.Mock)
    .mockResolvedValueOnce(
      response({ message: ["title required", "revision required"] }, 400),
    )
    .mockResolvedValueOnce(response({ message: "Baseline đã thay đổi" }, 409));
  await expect(api("/test")).rejects.toThrow(
    "title required. revision required",
  );
  await expect(api("/test")).rejects.toEqual(
    new ApiError(409, "Baseline đã thay đổi"),
  );
});
test("invalidates the session and signals the application on unauthorized responses", async () => {
  setToken("expired");
  const expired = jest.fn();
  window.addEventListener("session-expired", expired);
  (fetch as jest.Mock).mockResolvedValue(
    response({ message: "Hết phiên đăng nhập" }, 401),
  );
  await expect(api("/auth/me")).rejects.toThrow("Hết phiên đăng nhập");
  expect(hasToken()).toBe(false);
  expect(expired).toHaveBeenCalledTimes(1);
  window.removeEventListener("session-expired", expired);
});
test("a late 401 cannot expire a replacement session even when the token string is reused", async () => {
  setToken("same-token");
  let finish!: (value: Response) => void;
  (fetch as jest.Mock).mockReturnValue(new Promise<Response>((resolve) => { finish = resolve; }));
  const pending = api("/projects");
  setToken(null);
  setToken("same-token");
  const expired = jest.fn();
  window.addEventListener("session-expired", expired);
  finish(response({ message: "Old session expired" }, 401));
  await expect(pending).rejects.toMatchObject({ status: 401 });
  expect(sessionStorage.getItem("reqquality.token")).toBe("same-token");
  expect(expired).not.toHaveBeenCalled();
  window.removeEventListener("session-expired", expired);
});
test.each(["text/csv", null])(
  "downloads textual export with content type %s",
  async (type) => {
    (fetch as jest.Mock).mockResolvedValue(
      response("code,title\nR1,A", 200, type),
    );
    expect(await api("/export")).toContain("R1,A");
  },
);
test("query parameters are encoded and omit blank or missing filters while preserving zero", () => {
  expect(
    queryString({ search: "A & B", missing: undefined, blank: "", page: 0 }),
  ).toBe("?search=A+%26+B&page=0");
  expect(queryString({})).toBe("");
});
test("list helpers support envelope, array and unavailable data", () => {
  expect(items([1])).toEqual([1]);
  expect(items({ items: [2], total: 1, page: 1, pageSize: 25 })).toEqual([2]);
  expect(items()).toEqual([]);
  expect(items({} as Page<unknown>)).toEqual([]);
});
test("loads every selection page and retains existing filters", async () => {
  (fetch as jest.Mock)
    .mockResolvedValueOnce(
      response({ items: [{ id: "a" }], total: 2, page: 1, pageSize: 1 }),
    )
    .mockResolvedValueOnce(
      response({ items: [{ id: "b" }], total: 2, page: 2, pageSize: 1 }),
    );
  expect((await fetchAllPages("/cases?status=READY")).items).toEqual([
    { id: "a" },
    { id: "b" },
  ]);
  expect((fetch as jest.Mock).mock.calls[1][0]).toContain(
    "status=READY&page=2&pageSize=100",
  );
});
test("does not loop forever if a concurrent deletion empties a later selection page", async () => {
  (fetch as jest.Mock).mockResolvedValue(
    response({ items: [], total: 2, page: 1, pageSize: 100 }),
  );
  expect((await fetchAllPages("/cases")).items).toEqual([]);
  expect(fetch).toHaveBeenCalledTimes(1);
});
test("formats labels and missing timestamps without inventing status", () => {
  expect(label("PASSED")).toBe("Đạt");
  expect(label("CUSTOM")).toBe("CUSTOM");
  expect(label()).toBe("—");
  expect(date()).toBe("—");
  expect(date("2026-09-23T00:00:00Z")).toContain("23");
});

import { expect, test } from "@playwright/test";

const api = process.env.E2E_API_URL || "http://127.0.0.1:4000/api/v1";
test("PM clears an assignment durably without replacing the approved baseline", async ({ page, request }, testInfo) => {
  const stamp = Date.now().toString(36);
  const password = "Sprint4Browser123!";
  const accounts: Record<string, any> = {};
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const role of ["pm", "dev"]) {
    const response = await request.post(`${api}/auth/register`, { data: {
      email: `s4.${role}.${stamp}@example.test`, password, fullName: `Sprint 4 ${role}`,
    } });
    expect(response.status()).toBe(201);
    accounts[role] = await response.json();
  }
  const headers = { Authorization: `Bearer ${accounts.pm.accessToken}` };
  const projectResponse = await request.post(`${api}/projects`, { headers, data: { key: `S4${stamp}`.slice(0, 10), name: `Assignment check ${stamp}` } });
  expect(projectResponse.status()).toBe(201);
  const project = await projectResponse.json();
  const base = `${api}/projects/${project.id}`;
  expect((await request.post(base + "/members", { headers, data: { email: accounts.dev.user.email, role: "DEVELOPER" } })).status()).toBe(201);
  const created = await request.post(base + "/requirements", { headers, data: {
    title: "Persist assignment removal", description: "Only the assignment changes", type: "FUNCTIONAL", assignedToId: accounts.dev.user.id,
  } });
  expect(created.status()).toBe(201);
  let req = await created.json();
  for (const action of ["submit", "approve"]) {
    const response = await request.post(`${base}/requirements/${req.id}/${action}`, { headers, data: { expectedRevision: req.revision } });
    expect(response.status()).toBe(201);
    req = await response.json();
  }
  const baseline = req.approvedVersionId;
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(accounts.pm.user.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Dự án của bạn" })).toBeVisible();
  await page.goto(`/projects/${project.id}/requirements/${req.id}`);
  await page.getByRole("button", { name: "Chỉnh sửa", exact: true }).click();
  const form = page.getByRole("dialog");
  await expect(form.getByLabel("Người phụ trách")).toHaveValue(accounts.dev.user.id);
  await form.getByLabel("Người phụ trách").selectOption("");
  await form.getByLabel("Lý do thay đổi", { exact: false }).fill("Remove developer assignment");
  const saved = page.waitForResponse((response) => response.url() === `${base}/requirements/${req.id}` && response.request().method() === "PATCH");
  await form.getByRole("button", { name: "Lưu bản nháp" }).click();
  const response = await saved;
  expect(response.status()).toBe(200);
  expect(response.request().postDataJSON().assignedToId).toBeNull();
  expect((await response.json()).approvedVersionId).toBe(baseline);
  await expect(form).not.toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Chỉnh sửa", exact: true }).click();
  await expect(form.getByLabel("Người phụ trách")).toHaveValue("");
  await page.keyboard.press("Escape");
  await page.goto(`/projects/${project.id}/requirements?assigneeId=${accounts.dev.user.id}`);
  await expect(page.getByText("Không tìm thấy yêu cầu", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Persist assignment removal", exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Xóa bộ lọc", exact: true }).click();
  await expect(page.getByRole("link", { name: "Persist assignment removal", exact: true })).toBeVisible();
  await expect(page.getByRole("cell", { name: "Chưa phân công", exact: true })).toBeVisible();
  for (const width of [1440, 1024, 390]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.screenshot({ path: testInfo.outputPath(`assignment-cleared-${width}.png`), fullPage: true });
  }
  const persisted = await request.get(`${base}/requirements/${req.id}`, { headers });
  expect(persisted.status()).toBe(200);
  expect(await persisted.json()).toMatchObject({ assignedToId: null, approvedVersionId: baseline, status: "DRAFT" });
  expect(errors).toEqual([]);
});

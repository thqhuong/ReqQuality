import { expect, test, Page } from "@playwright/test";

const apiBase = process.env.E2E_API_URL || "http://127.0.0.1:4000/api/v1";
const password = "BrowserWorkflow123!";

async function signIn(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Dự án của bạn" }),
  ).toBeVisible();
}

test("three project roles complete a persisted requirement, failure, fix and fresh retest", async ({
  browser,
  request,
  baseURL,
}, testInfo) => {
  test.setTimeout(180_000);
  const stamp = Date.now().toString(36);
  const emails = Object.fromEntries(
    ["pm", "dev", "tester"].map((role) => [
      role,
      `browser.${role}.${stamp}@example.test`,
    ]),
  );
  for (const [role, email] of Object.entries(emails)) {
    const response = await request.post(`${apiBase}/auth/register`, {
      data: { email, password, fullName: `Browser ${role}` },
    });
    expect(response.status()).toBe(201);
  }
  const contexts = await Promise.all(
    [0, 1, 2].map(() =>
      browser.newContext({ baseURL, viewport: { width: 1440, height: 1000 } }),
    ),
  );
  const [pm, developer, tester] = await Promise.all(
    contexts.map((context) => context.newPage()),
  );
  const browserErrors: string[] = [];
  [pm, developer, tester].forEach((page) => {
    page.on("pageerror", (error) => browserErrors.push(error.message));
    page.on("dialog", (dialog) => dialog.accept());
  });
  try {
    await signIn(pm, emails.pm);
    await pm.getByRole("button", { name: "Tạo dự án", exact: true }).click();
    let form = pm.getByRole("dialog");
    await form
      .getByLabel("Tên dự án", { exact: false })
      .fill(`Browser workflow ${stamp}`);
    await form
      .getByLabel("Mã dự án", { exact: false })
      .fill(`B${stamp}`.slice(0, 10));
    await form.getByRole("button", { name: "Tạo dự án", exact: true }).click();
    await expect(
      pm.getByRole("heading", { name: "Tổng quan chất lượng" }),
    ).toBeVisible();
    const projectPath = new URL(pm.url()).pathname.replace("/overview", "");
    for (const [role, value] of [
      ["dev", "DEVELOPER"],
      ["tester", "TESTER"],
    ]) {
      await pm.getByRole("link", { name: "Thành viên", exact: true }).click();
      await pm
        .getByRole("button", { name: "Thêm thành viên", exact: true })
        .click();
      form = pm.getByRole("dialog");
      await form
        .getByLabel("Email tài khoản", { exact: false })
        .fill(emails[role]);
      await form.getByLabel("Vai trò", { exact: false }).selectOption(value);
      await form.getByRole("button", { name: "Lưu thay đổi" }).click();
      await expect(form).not.toBeVisible();
      await expect(
        pm.getByRole("cell", { name: emails[role], exact: true }),
      ).toBeVisible();
    }
    await pm
      .getByRole("link", { name: "Yêu cầu & backlog", exact: true })
      .click();
    await pm.getByRole("button", { name: "Thêm yêu cầu", exact: true }).click();
    form = pm.getByRole("dialog");
    await form
      .getByLabel("Tiêu đề yêu cầu", { exact: false })
      .fill("Cart rejects invalid quantities");
    await form
      .getByLabel("Mô tả chi tiết", { exact: false })
      .fill("The cart rejects zero and negative quantities.");
    await form
      .getByLabel("Tiêu chí chấp nhận", { exact: false })
      .fill("Quantity zero displays a specific error and preserves stock.");
    await form.getByRole("button", { name: "Lưu bản nháp" }).click();
    await expect(form).not.toBeVisible();
    await pm
      .getByRole("link", {
        name: "Cart rejects invalid quantities",
        exact: true,
      })
      .click();
    const requirementPath = new URL(pm.url()).pathname;
    await pm.reload();
    await expect(
      pm.getByRole("heading", {
        name: "Cart rejects invalid quantities",
        exact: true,
      }),
    ).toBeVisible();
    await pm.getByRole("button", { name: "Gửi duyệt", exact: true }).click();
    await pm
      .getByRole("button", { name: "Phê duyệt baseline", exact: true })
      .click();
    await pm
      .getByRole("dialog")
      .getByRole("button", { name: "Phê duyệt", exact: true })
      .click();
    await expect(
      pm.getByText("Baseline v1", { exact: false }).first(),
    ).toBeVisible();

    await signIn(tester, emails.tester);
    await tester.goto(`${projectPath}/test-cases`);
    await tester
      .getByRole("button", { name: "Thêm ca kiểm thử", exact: true })
      .click();
    form = tester.getByRole("dialog");
    await form
      .getByLabel("Tên ca kiểm thử", { exact: false })
      .fill("Reject zero quantity");
    await form
      .getByLabel("Các bước thực hiện", { exact: false })
      .fill(
        "Open cart → Cart is visible\nSet quantity to zero → Validation is shown",
      );
    await form
      .getByLabel("Kết quả kỳ vọng tổng thể", { exact: false })
      .fill("Specific validation; stock unchanged");
    await form.getByLabel("Trạng thái", { exact: false }).selectOption("READY");
    await form.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(form).not.toBeVisible();
    await tester
      .getByRole("link", { name: "Reject zero quantity", exact: true })
      .click();
    const casePath = new URL(tester.url()).pathname;
    await tester.getByRole("button", { name: "Thêm liên kết yêu cầu" }).click();
    form = tester.getByRole("dialog");
    await form
      .getByLabel("Baseline yêu cầu", { exact: false })
      .selectOption({ index: 1 });
    await form.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(form).not.toBeVisible();
    await tester.getByRole("button", { name: "Thực thi", exact: true }).click();
    form = tester.getByRole("dialog");
    await form
      .getByLabel("Kết quả thực thi", { exact: false })
      .selectOption("FAILED");
    await form
      .getByLabel("Kết quả thực tế", { exact: false })
      .fill("Zero quantity accepted");
    await form
      .getByLabel("Ghi chú / bằng chứng", { exact: false })
      .fill("Observed in browser regression");
    await form.getByRole("button", { name: "Ghi nhận kết quả" }).click();
    await expect(
      tester.getByRole("heading", { name: "Kết quả thực tế", exact: true }),
    ).toBeVisible();
    await tester
      .getByRole("link", { name: "Ghi nhận lỗi", exact: true })
      .click();
    form = tester.getByRole("dialog");
    await expect(
      form.getByLabel("Mô tả / kết quả thực tế", { exact: false }),
    ).toHaveValue("Zero quantity accepted");
    await form
      .getByLabel("Tiêu đề lỗi", { exact: false })
      .fill("Zero quantity validation missing");
    await form.getByRole("button", { name: "Tạo lỗi", exact: true }).click();
    await expect(
      tester.getByRole("heading", {
        name: "Zero quantity validation missing",
        exact: true,
      }),
    ).toBeVisible();
    const defectPath = new URL(tester.url()).pathname;

    await pm.goto(defectPath);
    await pm.getByRole("button", { name: "Phân công", exact: true }).click();
    form = pm.getByRole("dialog");
    await form
      .getByLabel("Lập trình viên xử lý", { exact: false })
      .selectOption({ label: "Browser dev" });
    await form.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(form).not.toBeVisible();
    await signIn(developer, emails.dev);
    await developer.goto(requirementPath);
    await expect(
      developer.getByRole("button", { name: "Chỉnh sửa", exact: true }),
    ).toHaveCount(0);
    await expect(
      developer.getByRole("button", {
        name: "Phê duyệt baseline",
        exact: true,
      }),
    ).toHaveCount(0);
    await developer.goto(defectPath);
    await developer
      .getByRole("button", { name: "Bắt đầu xử lý", exact: true })
      .click();
    await developer
      .getByRole("button", { name: "Đánh dấu đã sửa", exact: true })
      .click();
    form = developer.getByRole("dialog");
    await form
      .getByLabel("Nội dung đã sửa và cách kiểm tra", { exact: false })
      .fill("Added positive integer validation before updating stock.");
    await form.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(form).not.toBeVisible();
    await expect(
      developer.getByRole("button", { name: "Kiểm tra lại", exact: true }),
    ).toHaveCount(0);

    await tester.reload();
    await tester
      .getByRole("button", { name: "Chọn mục tiêu xác minh", exact: true })
      .click();
    form = tester.getByRole("dialog");
    await form
      .getByLabel("Ca kiểm thử xác minh", { exact: false })
      .selectOption({ index: 1 });
    await form
      .getByLabel("Căn cứ chọn mục tiêu xác minh", { exact: false })
      .fill("Reproduces zero quantity behavior.");
    await form.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(form).not.toBeVisible();
    await tester
      .getByRole("button", { name: "Kiểm tra lại", exact: true })
      .click();
    form = tester.getByRole("dialog");
    await form
      .getByLabel("Kết quả thực thi", { exact: false })
      .selectOption("PASSED");
    await form
      .getByLabel("Kết quả thực tế", { exact: false })
      .fill("Zero rejected; stock unchanged");
    await form.getByRole("button", { name: "Lưu thay đổi" }).click();
    await expect(form).not.toBeVisible();
    await expect(
      tester.getByText("Đã đóng", { exact: true }).first(),
    ).toBeVisible();
    await tester.reload();
    await expect(
      tester.getByText("Đã đóng", { exact: true }).first(),
    ).toBeVisible();
    await tester.goto(casePath);
    await tester.getByRole("button", { name: "Thực thi", exact: true }).click();
    form = tester.getByRole("dialog");
    await expect(
      form.getByLabel("Kết quả thực tế", { exact: false }),
    ).toHaveValue("");
    await expect(
      form.getByLabel("Ghi chú / bằng chứng", { exact: false }),
    ).toHaveValue("");
    await form.getByRole("button", { name: "Đóng hộp thoại" }).click();

    await pm.goto(`${projectPath}/traceability`);
    await expect(
      pm.getByRole("heading", { name: "Ma trận truy vết", exact: true }),
    ).toBeVisible();
    await expect(
      pm.getByRole("table").getByText("Đã xác minh", { exact: true }).first(),
    ).toBeVisible();
    await pm.goto(requirementPath);
    await pm.getByRole("button", { name: "Chỉnh sửa", exact: true }).click();
    form = pm.getByRole("dialog");
    await form
      .getByLabel("Mô tả chi tiết", { exact: false })
      .fill("The cart rejects zero, negative and fractional quantities.");
    await form
      .getByLabel("Lý do thay đổi", { exact: false })
      .fill("Add fractional quantity acceptance rule.");
    await form.getByRole("button", { name: "Lưu bản nháp" }).click();
    await expect(form).not.toBeVisible();
    await pm.goto(`${projectPath}/traceability`);
    await expect(
      pm.getByRole("table").getByText("Đã xác minh", { exact: true }).first(),
    ).toBeVisible();
    await pm.goto(requirementPath);
    await pm.getByRole("button", { name: "Gửi duyệt", exact: true }).click();
    await pm
      .getByRole("button", { name: "Phê duyệt baseline", exact: true })
      .click();
    await pm
      .getByRole("dialog")
      .getByRole("button", { name: "Phê duyệt", exact: true })
      .click();
    await expect(
      pm.getByText("Baseline v2", { exact: false }).first(),
    ).toBeVisible();
    await tester.goto(casePath);
    await expect(
      tester.getByRole("button", { name: "Thực thi", exact: true }),
    ).toBeDisabled();
    await tester
      .getByRole("button", { name: "Xác nhận rà soát baseline", exact: true })
      .click();
    await expect(
      tester.getByRole("button", { name: "Thực thi", exact: true }),
    ).toBeEnabled();
    await pm.goto(`${projectPath}/traceability`);
    await expect(
      pm.getByRole("table").getByText("Đã xác minh", { exact: true }),
    ).toHaveCount(0);
    await expect(
      pm.getByText("Chưa chạy", { exact: true }).first(),
    ).toBeVisible();
    for (const width of [1440, 1024, 390]) {
      await pm.setViewportSize({ width, height: 960 });
      await expect(
        pm.getByRole("heading", { name: "Ma trận truy vết", exact: true }),
      ).toBeVisible();
      const overflow = await pm.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow, `page overflow at ${width}px`).toBe(false);
      await pm.screenshot({
        path: testInfo.outputPath(`traceability-${width}.png`),
        fullPage: true,
      });
    }
    expect(browserErrors).toEqual([]);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});

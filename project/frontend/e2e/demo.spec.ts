import { expect, test } from "@playwright/test";

test("demo navigation, keyboard dialogs and filtered CSV use persisted records", async ({
  page,
}, testInfo) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("pm@reqquality.local");
  await page
    .getByLabel("Mật khẩu", { exact: true })
    .fill(process.env.E2E_DEMO_PASSWORD || "ReqQuality123!");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.getByRole("link", { name: /ECOMM Commerce/ }).click();
  await expect(
    page.getByRole("heading", { name: "Tổng quan chất lượng", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("5/6 yêu cầu có test liên kết", { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: testInfo.outputPath("demo-dashboard-1440.png"),
    fullPage: true,
  });
  const routes = [
    ["Yêu cầu & backlog", "Yêu cầu & backlog"],
    ["Ma trận truy vết", "Ma trận truy vết"],
    ["Kế hoạch kiểm thử", "Kế hoạch kiểm thử"],
    ["Ca kiểm thử", "Ca kiểm thử"],
    ["Lịch sử thực thi", "Lịch sử thực thi"],
    ["Theo dõi lỗi", "Theo dõi lỗi"],
    ["Báo cáo", "Kiểm thử & tiến độ chất lượng"],
    ["Thành viên", "Thành viên"],
    ["Thiết lập dự án", "Thông tin dự án"],
  ];
  for (const [link, heading] of routes) {
    await page
      .getByRole("navigation")
      .getByRole("link", { name: link, exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: heading, exact: true }),
    ).toBeVisible();
    await expect(page.getByRole("alert")).toHaveCount(0);
  }
  await page
    .getByRole("navigation")
    .getByRole("link", { name: "Yêu cầu & backlog", exact: true })
    .click();
  const add = page.getByRole("button", { name: "Thêm yêu cầu", exact: true });
  await add.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(add).toBeFocused();
  await page
    .getByRole("combobox", { name: "Lọc loại yêu cầu" })
    .selectOption("USER_STORY");
  await page.getByRole("textbox", { name: "Tìm kiếm" }).fill("Áp dụng");
  await expect(page).toHaveURL(/search=/);
  await expect(
    page.getByRole("link", { name: "Áp dụng mã giảm giá", exact: true }),
  ).toBeVisible();
  const responsePromise = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return (
      url.pathname.endsWith("/export") &&
      url.searchParams.get("resource") === "requirements"
    );
  });
  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("button", { name: "Xuất CSV", exact: true }).click();
  const response = await responsePromise;
  const download = await downloadPromise;
  expect(response.status()).toBe(200);
  expect(new URL(response.url()).searchParams.get("type")).toBe("USER_STORY");
  expect(new URL(response.url()).searchParams.get("search")).toBe("Áp dụng");
  const csv = await response.text();
  expect(csv).toContain("ECOMM-REQ-003");
  expect(csv).not.toContain("ECOMM-REQ-001");
  expect(download.suggestedFilename()).toBe("ECOMM-requirements.csv");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("navigation")).not.toBeVisible();
  const menu = page.getByRole("button", { name: "Mở menu", exact: true });
  await menu.click();
  await expect(
    page.getByRole("button", { name: "Đóng menu", exact: true }),
  ).toHaveAttribute("aria-expanded", "true");
  const brand = page.getByRole("link", { name: "ReqQuality WORKSPACE" });
  await expect(brand).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(
    page.getByRole("button", { name: "Đăng xuất", exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(brand).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  expect(errors).toEqual([]);
});

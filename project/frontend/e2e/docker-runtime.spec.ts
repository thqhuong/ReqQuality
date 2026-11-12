import { expect, test } from "@playwright/test";

test("direct project deep links and refresh preserve login", async ({
  page,
  baseURL,
}) => {
  const apiResponses: string[] = [];
  page.on("response", (response) => {
    if (new URL(response.url()).pathname.startsWith("/api/v1/"))
      apiResponses.push(response.url());
  });
  await page.goto("/login");
  await page.getByLabel("Email", { exact: true }).fill("pm@reqquality.local");
  await page
    .getByLabel("Mật khẩu", { exact: true })
    .fill(process.env.E2E_DEMO_PASSWORD || "ReqQuality123!");
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.getByRole("link", { name: /ECOMM Commerce/ }).click();
  await page
    .getByRole("link", { name: "Yêu cầu & backlog", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Yêu cầu & backlog", exact: true }),
  ).toBeVisible();
  const deepLink = page.url();
  const direct = await page.goto(deepLink);
  expect(direct?.status()).toBe(200);
  expect(direct?.headers()["content-type"]).toContain("text/html");
  await expect(
    page.getByRole("link", { name: "Áp dụng mã giảm giá", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("link", { name: "Áp dụng mã giảm giá", exact: true }),
  ).toBeVisible();
  await expect(page.getByRole("alert")).toHaveCount(0);
  expect(apiResponses.length).toBeGreaterThan(0);
  if (process.env.E2E_SAME_ORIGIN === "true") {
    for (const url of apiResponses)
      expect(new URL(url).origin).toBe(new URL(baseURL!).origin);
  }
});

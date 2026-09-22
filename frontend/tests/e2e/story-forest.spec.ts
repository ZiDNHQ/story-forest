import { test, expect } from "@playwright/test";

const account = process.env.E2E_ACCOUNT || "admin@storyforest.local";
const password = process.env.E2E_PASSWORD || "admin123";

test.describe("故事森林关键流程", () => {
  test("未登录用户不能访问管理员接口或上传资源", async ({ request }) => {
    const adminResponse = await request.get("/api/admin/stories");
    expect(adminResponse.status()).toBe(401);

    const assetResponse = await request.post("/api/assets", {
      data: { dataUrl: "data:image/png;base64,ZmFrZQ==", type: "avatar" },
    });
    expect(assetResponse.status()).toBe(401);
  });

  test("管理员可以打开审核工作台", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "登录" }).click();
    await page.getByLabel("邮箱 / 用户名").fill(account);
    await page.getByLabel("密码").fill(password);
    await page.getByRole("dialog").getByRole("button", { name: "登录", exact: true }).click();
    await page.getByRole("link", { name: "管理" }).click();
    await expect(page).toHaveURL(/\/admin$/);
    await expect(page.getByRole("heading", { name: "管理员工作台" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "故事管理" })).toBeVisible();
  });

  test("登录后可以打开个人主页", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "登录" }).click();
    await page.getByLabel("邮箱 / 用户名").fill(account);
    await page.getByLabel("密码").fill(password);
    await page.getByRole("dialog").getByRole("button", { name: "登录", exact: true }).click();
    await expect(page.locator('a[title="个人主页"]')).toBeVisible();
    await page.locator('a[title="个人主页"]').click();
    await expect(page).toHaveURL(/\/profile$/);
  });

  test("可以打开标签筛选页", async ({ page }) => {
    await page.goto("/story/story-1");
    const tag = page.locator("a[href^='/tag?tag=']").first();
    await expect(tag).toBeVisible();
    await tag.click();
    await expect(page).toHaveURL(/\/tag\?tag=/);
    await expect(page.getByText("标签筛选")).toBeVisible();
  });

  test("代码专区可以切换排序并请求后端排序参数", async ({ page }) => {
    let requestedUrl = "";
    page.on("request", (request) => {
      if (request.url().includes("/api/stories") && request.url().includes("sort=views")) requestedUrl = request.url();
    });
    await page.goto("/code");
    await page.getByRole("button", { name: "浏览" }).click();
    await expect.poll(() => requestedUrl).toContain("sort=views");
  });

  test("登录用户可以打开发布页面", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "登录" }).click();
    await page.getByLabel("邮箱 / 用户名").fill(account);
    await page.getByLabel("密码").fill(password);
    await page.getByRole("dialog").getByRole("button", { name: "登录", exact: true }).click();
    await expect(page.locator('a[title="个人主页"]')).toBeVisible();
    await page.goto("/publish");
    await expect(page.getByRole("heading", { name: "发布你的故事" })).toBeVisible();
  });

  test("作者主页可以从故事详情打开", async ({ page }) => {
    await page.goto("/story/story-1");
    await page.locator("a[href^='/author/']").first().click();
    await expect(page).toHaveURL(/\/author\/\d+$/);
    await expect(page.getByRole("heading", { name: "作品列表" })).toBeVisible();
  });
});

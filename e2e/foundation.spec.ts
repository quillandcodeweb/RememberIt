import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const PAGES = ["/home", "/calendar", "/events/new", "/insights", "/profile"];

test.use({ timezoneId: "Asia/Kolkata" });

test("every navigation item opens its page", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/home");
  for (const [name, url, heading] of [
    ["Calendar", "/calendar", "Calendar"],
    ["Add event", "/events/new", "What happened?"],
    ["Insights", "/insights", "Insights"],
    ["Profile", "/profile", "Profile"],
    ["Home", "/home", /on day/],
  ] as const) {
    const link = page
      .getByRole("navigation", { name: "Main" })
      .getByRole("link", { name, exact: true });
    await link.click();
    await expect(page).toHaveURL(url);
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(link).toHaveAttribute("aria-current", "page");
  }
});

test("Home labels its sample data and shows the events behind a discovery", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-24T12:00:00+05:30"));
  await page.goto("/home");
  await expect(page.getByText("Sample life.")).toBeVisible();
  // 11 February 2003 to 24 December 2026.
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    /on day 8,717\./,
  );

  const featured = page.getByRole("region", { name: "Featured discovery" });
  await expect(featured).toContainText(
    "5 events on 15 March, across 3 different years",
  );
  await featured.getByText("How do we know?").click();
  await expect(featured.getByRole("listitem")).toHaveCount(5);
  await expect(featured.getByText("Flight to Lisbon")).toBeVisible();
});

test("today's discovery survives a refresh", async ({ page }) => {
  await page.goto("/home");
  const card = page.getByRole("region").or(page.locator("section")).filter({
    has: page.getByRole("heading", { name: "Today’s discovery" }),
  });
  const before = await card.first().innerText();
  await page.reload();
  await expect(card.first()).toHaveText(before, { useInnerText: true });
});

test("a chosen theme is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/profile");
  await page.getByText("Dark", { exact: true }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    "rgb(23, 20, 18)",
  );
  await expect(page.getByLabel("Dark", { exact: true })).toBeChecked();

  await page
    .getByRole("button", { name: "Switch between light and dark" })
    .click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("the date explorer calculates from a chosen date", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-24T12:00:00+05:30"));
  await page.goto("/insights");
  await expect(page.getByText("20,976")).toBeVisible();
  await expect(page.getByText("arrives on Sunday, 17 January 2027.")).toBeVisible();

  const input = page.getByLabel("Pick a date");
  await input.fill("2000-01-01");
  await expect(page.getByText("Showing 1 January 2000.")).toBeVisible();
  await expect(page.getByText("Saturday", { exact: true })).toBeVisible();

  await input.fill("2030-01-01");
  await input.blur();
  await expect(page.getByText("Choose a real date")).toBeVisible();
});

test("the date explorer sends nothing over the network", async ({ page }) => {
  await page.goto("/insights");
  await page.waitForLoadState("networkidle");
  const requests: string[] = [];
  page.on("request", (request) => requests.push(request.url()));
  await page.getByLabel("Pick a date").fill("2001-02-03");
  await expect(page.getByText("Showing 3 February 2001.")).toBeVisible();
  await page.waitForTimeout(500);
  expect(requests).toEqual([]);
});

for (const colorScheme of ["light", "dark"] as const) {
  for (const path of PAGES) {
    test(`${path} is accessible and fits the screen in ${colorScheme} mode`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(path);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
      const { violations } = await new AxeBuilder({ page }).analyze();
      expect(violations.map(({ id, nodes }) => [id, nodes[0].html])).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}

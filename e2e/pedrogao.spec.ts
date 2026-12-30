import { expect, test, type Page } from "@playwright/test";
import { SECTIONS } from "../lib/narrative";

const { rows, spotting, standing } = SECTIONS.find((s) => s.id === "fogo")!.fireBeats;

/** Scrolls to a fraction of the pin: 0 = just pinned, 1 = about to release. */
async function parkAt(page: Page, progress: number) {
  await page.evaluate((p) => {
    const scene = document.querySelector(".pedrogao-scene") as HTMLElement;
    const top = scene.getBoundingClientRect().top + window.scrollY;
    window.scrollTo(0, top + (scene.offsetHeight - window.innerHeight) * p);
  }, progress);
}

const styleOf = (page: Page, selector: string, property: string) =>
  page
    .locator(selector)
    .first()
    .evaluate((el, prop) => getComputedStyle(el).getPropertyValue(prop), property);

test.describe("Pedrógão fire scene", () => {
  test("plays its captions in turn and ends on the cork oak", async ({ page }) => {
    await page.goto("/pt");
    test.skip(
      !(await page.evaluate(() => CSS.supports("animation-timeline: view()"))),
      "engine has no scroll-driven animations",
    );
    await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
    // Late hydration of #lucro's track moves this scene down the document.
    await page.waitForLoadState("networkidle");

    const opacityOf = (text: string) =>
      page
        .locator(".pedrogao-caption", { hasText: text })
        .evaluate((el) => Number(getComputedStyle(el).opacity));

    await parkAt(page, 0.1);
    await expect.poll(() => opacityOf(rows.pt)).toBeGreaterThan(0.9);
    expect(await opacityOf(standing.pt)).toBe(0);

    // Mid-flight: a 0s duration would have the bark already landed here.
    await parkAt(page, 0.25);
    await expect.poll(() => styleOf(page, ".pedrogao-bark", "translate")).not.toMatch(/^(none|0px)/);

    await parkAt(page, 0.38);
    await expect.poll(() => opacityOf(spotting.pt)).toBeGreaterThan(0.9);

    await parkAt(page, 0.99);
    await expect.poll(() => opacityOf(standing.pt)).toBeGreaterThan(0.9);
    expect(await opacityOf(spotting.pt)).toBe(0);
    expect(await styleOf(page, ".pedrogao-sky", "opacity")).toBe("0");
    expect(await styleOf(page, ".pedrogao-blackout", "opacity")).toBe("0");
  });

  test("focusing the source link reveals its caption", async ({ page }) => {
    await page.goto("/pt");
    const caption = page.locator(".pedrogao-caption", { hasText: standing.pt });
    await caption.getByRole("link").focus();
    await expect.poll(() => caption.evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
  });

  test.describe("reduced motion", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });

    test("rests on the final frame with every caption readable", async ({ page }) => {
      await page.goto("/pt");
      expect(await styleOf(page, ".pedrogao-stage", "position")).toBe("relative");
      expect(await styleOf(page, ".pedrogao-sky", "opacity")).toBe("0");
      for (const claim of [rows, spotting, standing]) {
        await expect(page.getByText(claim.pt)).toBeVisible();
      }
      const fits = await page.evaluate(() => {
        const stage = document.querySelector(".pedrogao-stage") as HTMLElement;
        const captions = document.querySelector(".pedrogao-captions") as HTMLElement;
        return captions.offsetHeight <= stage.clientHeight;
      });
      expect(fits, "captions must not clip inside the stage").toBe(true);
    });
  });
});

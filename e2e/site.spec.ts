/**
 * End-to-end smoke tests against the production build (see playwright.config.ts
 * `webServer`). E2E is where the things unit tests can't reach get verified:
 * the proxy's locale negotiation, the real scroll behaviour of the forest
 * scenes, and reduced-motion rendering — in Chromium AND WebKit (Safari engine).
 */
import { expect, test, type Page } from "@playwright/test";
import { getDictionary } from "../lib/i18n";

// Assert captions via the dictionary so copy edits can't silently strand the test.
const PT = getDictionary("pt");

// PT is the default for everyone — even an English browser lands on /pt and
// opts into EN via the toggle.
test.describe("default locale (proxy)", () => {
  test.describe("English browser", () => {
    test.use({ locale: "en-US" });
    test("/ lands on /pt regardless of browser language", async ({ page }) => {
      await page.goto("/");
      await expect(page).toHaveURL(/\/pt$/);
      await expect(page.locator("html")).toHaveAttribute("lang", "pt");
    });
  });
});

test("PT page renders the narrative with exactly one h1", async ({ page }) => {
  await page.goto("/pt");
  await expect(page.locator("h1")).toHaveCount(1);
  // Both scroll scenes and the sources footer are present in the document.
  await expect(page.locator("#floresta")).toHaveCount(1);
  await expect(page.locator("#renascer")).toHaveCount(1);
});

test("EN route is live with its own lang attribute", async ({ page }) => {
  await page.goto("/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("h1")).toHaveCount(1);
});

test("scrolling into the forest scene shows the sticky stage caption", async ({
  page,
}) => {
  await page.goto("/pt");
  await page.locator("#floresta").scrollIntoViewIfNeeded();
  await expect(
    page.getByText(PT.forestRevealCaption),
  ).toBeVisible();
});

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("the page still renders every scene without scroll animations", async ({
    page,
  }) => {
    await page.goto("/pt");
    await expect(page.locator("#floresta")).toHaveCount(1);
    await page.locator("#floresta").scrollIntoViewIfNeeded();
    // Static fallback: layers sit at their parted base transform, no animation.
    await expect(
      page.getByText(PT.forestRevealCaption),
    ).toBeVisible();
  });
});

/**
 * The who-profits scene (#lucro) pins only at ≥1024×700 — below that it stays in
 * normal flow by design, so the pin assertions are desktop-gated while the
 * content assertion runs everywhere.
 *
 * The pin also waits on hydration: every rule is gated on [data-beat], which
 * WhoProfitsStage only stamps once mounted (that gate is what makes the scene
 * degrade to static flow with JS off). So the desktop tests wait for the
 * attribute first — which doubles as the assertion that the controller mounts.
 */
const pinned = (page: Page) => page.locator("#lucro .who-profits-track[data-beat]");
test.describe("who-profits scene", () => {
  test("every profit-side org is readable at any viewport", async ({ page }) => {
    await page.goto("/pt");
    await page.locator("#lucro").scrollIntoViewIfNeeded();
    const cards = page.locator("#lucro .who-profits-card");
    await expect(cards).toHaveCount(3);
    for (const name of ["The Navigator Company", "Altri", "CELPA"]) {
      await expect(page.locator("#lucro").getByRole("heading", { name: new RegExp(name) })).toBeVisible();
    }
  });

  test("the assembled row fits inside the pinned stage", async ({ page }, testInfo) => {
    const vp = testInfo.project.use.viewport;
    test.skip(!vp || vp.width < 1024 || vp.height < 700, "scene only pins on desktop");

    await page.goto("/pt");
    await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
    await pinned(page).waitFor();

    // Like the mobile pin checks: clipping is a LAYOUT property, and the scene
    // only ever moves cards with translate/rotate/opacity, so the row's natural
    // height is stable at any scroll position and measurable without scrolling.
    const { stageH, contentH, position } = await page.evaluate(() => {
      const stage = document.querySelector("#lucro .who-profits-stage") as HTMLElement;
      const wrap = stage.querySelector(".who-profits-wrap") as HTMLElement;
      return {
        stageH: stage.clientHeight,
        contentH: wrap.scrollHeight,
        position: getComputedStyle(stage).position,
      };
    });

    expect(position, "the stage should be pinned on desktop").toBe("sticky");
    expect(
      contentH,
      `who-profits row (${contentH}px) is taller than its ${stageH}px stage — it clips`,
    ).toBeLessThanOrEqual(stageH);
  });

  // The point of the scene: scroll TRIGGERS a beat, it does not scrub one.
  //
  // Beat 2 fires 125vh past the pin start, so this stops 2vh past it and never
  // scrolls again. A scrubbed timeline could only ever be 2vh into the first
  // card's entrance here; only a self-completing transition puts that card all
  // the way in. Card 3 (beat 4, 90vh further on) staying hidden is the other
  // half of it — the beats have to be discrete, not one lump.
  test("a card completes on a sliver of scroll past its trigger", async ({ page }, testInfo) => {
    const vp = testInfo.project.use.viewport;
    test.skip(!vp || vp.width < 1024 || vp.height < 700, "scene only pins on desktop");

    await page.goto("/pt");
    await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
    // Also settles the track at its full 570vh, which the offset below assumes.
    await pinned(page).waitFor();

    await page.evaluate(() => {
      const track = document.querySelector("#lucro .who-profits-track") as HTMLElement;
      const pinStart = track.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, pinStart + window.innerHeight * 1.27);
    });

    const cards = page.locator("#lucro .who-profits-card");
    const opacity = (n: number) =>
      cards.nth(n).evaluate((el) => getComputedStyle(el).opacity);

    await expect.poll(() => opacity(0)).toBe("1");
    await expect(cards.first()).toBeInViewport();
    expect(await opacity(2), "the third card belongs to a later beat").toBe("0");
  });

  // The handover into §6: the zoom is the ONLY thing that covers the canopy —
  // nothing fades in underneath, or it reads as the next section's background
  // arriving early. So the zoomed card has to reach past every edge on its own,
  // and §6 has to paint the very colour it leaves behind.
  test("the zoomed card covers the viewport and §6 opens on its colour", async ({ page }, testInfo) => {
    const vp = testInfo.project.use.viewport;
    test.skip(!vp || vp.width < 1024 || vp.height < 700, "scene only pins on desktop");

    await page.goto("/pt");
    await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
    await pinned(page).waitFor();

    // Past the last beat (300vh) with room for the outro to finish, but still
    // inside the pin — the track is 470vh, so the stage releases at 370vh.
    await page.evaluate(() => {
      const track = document.querySelector(".who-profits-track") as HTMLElement;
      const pinStart = track.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, pinStart + window.innerHeight * 3.4);
    });

    const card = page.locator("#lucro .who-profits-card").first();
    // getBoundingClientRect() includes the transform, so this measures the plane
    // as painted. Polled, because the zoom is the tail of a delayed chain.
    await expect
      .poll(
        () =>
          card.evaluate((el) => {
            const { left, top, right, bottom } = el.getBoundingClientRect();
            return left <= 0 && top <= 0 && right >= window.innerWidth && bottom >= window.innerHeight;
          }),
        { message: "the zoomed card should reach past every edge — no canopy left showing" },
      )
      .toBe(true);

    const colour = await card.evaluate((el) => getComputedStyle(el).backgroundColor);
    // At this viewport (720px tall) §6 is below the pin's height gate, so it is
    // the unpinned fallback being checked here: the section box carries the
    // colour itself. The pinned path is the next test.
    const plane = await page
      .locator("#fogo")
      .evaluate((el) => getComputedStyle(el).backgroundImage);
    expect(plane, "§6 should open on the plane colour and fade it out at its foot")
      .toContain(colour);
  });

  // The point of the hand-off: §6's copy RESOLVES on the plane instead of
  // sliding up into it. So the heading has to gain opacity without moving a
  // pixel. Needs a viewport tall enough for the pin (≥900px) — taller than the
  // project default, so this test sets its own.
  test("§6's copy resolves in place on the plane, without travelling", async ({ page }, testInfo) => {
    const vp = testInfo.project.use.viewport;
    test.skip(!vp || vp.width < 1024, "the plane hand-off is a desktop scene");

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/pt");
    test.skip(
      !(await page.evaluate(() => CSS.supports("animation-timeline: view()"))),
      "engine has no scroll-driven animations — the section stays in normal flow",
    );
    await page.addStyleTag({ content: "html{scroll-behavior:auto !important}" });
    // §5's track only takes its 470vh once the controller mounts, which moves §6
    // down the document — so wait for that before measuring anything.
    await pinned(page).waitFor();

    // Re-measures on every call: the offset is what matters, not a stale number.
    const parkAt = (vh: number) =>
      page.evaluate((v) => {
        const s6 = document.querySelector("#fogo") as HTMLElement;
        const top = s6.getBoundingClientRect().top + window.scrollY;
        window.scrollTo(0, top + window.innerHeight * v);
      }, vh);
    const sample = () =>
      page.evaluate(() => {
        const stage = document.querySelector("#fogo .plane-stage") as HTMLElement;
        const heading = document.querySelector("#fogo h2") as HTMLElement;
        return {
          position: getComputedStyle(stage).position,
          stageTop: Math.round(stage.getBoundingClientRect().top),
          headingTop: Math.round(heading.getBoundingClientRect().top),
          opacity: Number(getComputedStyle(heading).opacity),
          bg: getComputedStyle(stage).backgroundColor,
        };
      });

    // Polled, not read once: a scroll-driven animation settles on the next frame,
    // so the value straight after scrollTo is still the old one.
    const opacity = () => sample().then((s) => s.opacity);

    await parkAt(0.002); // just inside the pin: nothing has resolved yet
    await expect.poll(opacity, { message: "the copy should not be there yet" }).toBeLessThan(0.2);
    const arriving = await sample();

    await parkAt(1); // a viewport further in: the heading's window has passed
    await expect.poll(opacity, { message: "the copy should have resolved" }).toBeGreaterThan(0.9);
    const resolved = await sample();

    expect(arriving.position, "§6 should pin at this viewport").toBe("sticky");
    expect(arriving.stageTop, "the stage should be held at the top").toBe(0);
    expect(resolved.stageTop).toBe(0);
    // The whole point: it appeared, it did not travel.
    expect(resolved.headingTop, "the heading must not move while it resolves").toBe(
      arriving.headingTop,
    );
    // And it resolved on the plane the scene above left behind.
    const cardColour = await page
      .locator("#lucro .who-profits-card")
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(resolved.bg, "the stage should hold the card's colour").toBe(cardColour);

    // A sticky stage cannot scroll, so copy taller than it would simply never be
    // read. This is the constraint the pin's ≥900px height gate is derived from —
    // add a paragraph to §6 and this is what tells you.
    const fit = await page.evaluate(() => {
      const stage = document.querySelector("#fogo .plane-stage") as HTMLElement;
      const copy = document.querySelector("#fogo .section-index") as HTMLElement;
      return { stageH: stage.clientHeight, copyH: copy.scrollHeight };
    });
    expect(
      fit.copyH,
      `§6's copy (${fit.copyH}px) is taller than its ${fit.stageH}px stage — it clips`,
    ).toBeLessThanOrEqual(fit.stageH);
  });

  test.describe("reduced motion", () => {
    test.use({ contextOptions: { reducedMotion: "reduce" } });

    test("no pin, and all three cards sit at their resolved state", async ({ page }) => {
      await page.goto("/pt");
      const state = await page.evaluate(() => {
        const stage = document.querySelector("#lucro .who-profits-stage") as HTMLElement;
        const cards = [...document.querySelectorAll("#lucro .who-profits-card")];
        return {
          position: getComputedStyle(stage).position,
          cards: cards.map((c) => {
            const s = getComputedStyle(c);
            return { opacity: s.opacity, translate: s.translate, rotate: s.rotate };
          }),
        };
      });
      expect(state.position).not.toBe("sticky");
      for (const c of state.cards) {
        expect(c.opacity).toBe("1");
        expect(c.translate).toBe("none");
        expect(c.rotate).toBe("none");
      }
    });
  });
});

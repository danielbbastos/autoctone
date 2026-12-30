/* Shared shell for every scroll section. `heading` is configurable so the page
 * keeps a single <h1>; body sources are de-duplicated into one footer row. */
import type { ReactNode } from "react";
import { sectionNumber, type Section } from "@/lib/narrative";
import type { SourceRef } from "@/lib/types";
import { getDictionary, localize, pick, type Locale } from "@/lib/i18n";
import { SourceMarks } from "./SourceMarks";
import { CrossLink } from "./CrossLink";
import { WhoProfitsStage } from "./WhoProfitsStage";

/** Unique source refs across the section's body, in first-seen order. */
export function collectSources(section: Section): SourceRef[] {
  const seen = new Set<string>();
  return section.body
    .flatMap((claim) => claim.sources)
    .filter((ref) => (seen.has(ref.id) ? false : (seen.add(ref.id), true)));
}

export function NarrativeSection({
  section,
  locale,
  index,
  heading = "h2",
  staged = false,
  firstStaged = false,
  whoProfits = false,
  seamAbove = false,
  planeAbove = false,
  children,
}: {
  section: Section;
  locale: Locale;
  /** 1-based position in SECTIONS; drives the ghost numeral and the kicker. */
  index: number;
  heading?: "h1" | "h2";
  /**
   * Cinematic variant: the section grows tall and pins, opening with the title
   * centred, then the title rises and the rest resolves out of blur as you
   * scroll. Staging lives in globals.css (".staged-scene").
   */
  staged?: boolean;
  /**
   * First scene of a shared-backdrop run: it owns the opening black curtain and
   * the seam into the previous scene. Later scenes in the run open straight onto
   * the already-revealed photo, so they skip both.
   */
  firstStaged?: boolean;
  /**
   * Who-profits variant: the section pins, the copy leaves, then `children`
   * assemble sideways. Unlike every other variant the children are lifted OUT of
   * `.section-index` — the card row is wider than the copy measure and has to be
   * a sibling of it, not a descendant.
   */
  whoProfits?: boolean;
  /**
   * Soften the top edge with an emerald seam — for a normal section that follows
   * a dark full-bleed scene (the burnt-forest run), so the backdrop dissolves
   * into the canopy instead of cutting.
   */
  seamAbove?: boolean;
  /**
   * Open on the flat colour the scene above zoomed into rather than on the
   * canopy — the who-profits outro hands its plane to this section, which paints
   * the identical value so the join cannot be seen. Because that field is already
   * still when the reader gets here, this section pins too and its blocks resolve
   * ON the plane rather than sliding up into it. Staging: ".plane-carry".
   */
  planeAbove?: boolean;
  children?: ReactNode;
}) {
  const dict = getDictionary(locale);
  const Heading = heading;

  const number = sectionNumber(index);
  const kicker = pick(locale, section.kicker, section.kickerEn);
  const sources = collectSources(section);

  // Pinned variants move the padding/centring onto the sticky stage; the tall
  // outer section exists only to supply scroll distance.
  const pinned = staged || planeAbove;
  const layout = `flex min-h-screen flex-col justify-center px-6 sm:px-12 ${
    pinned ? "py-16" : "py-32"
  }`;

  const content = (
    <div className="section-index relative z-10 mx-auto w-full max-w-4xl" data-index={number}>
      <p className="mb-4 flex items-center gap-3 text-xs font-medium uppercase tracking-[0.25em] text-cork">
        <span aria-hidden className="h-px w-8 bg-cork/60" />
        {number} · {kicker}
      </p>
      <Heading
        className={`font-display text-3xl font-semibold leading-[1.05] tracking-tight text-emerald-50 sm:text-5xl ${
          staged ? "staged-title" : ""
        }`}
      >
        {pick(locale, section.titlePt, section.titleEn)}
      </Heading>

        {section.body.map((claim, i) => (
          <p
            key={i}
            className={`mt-6 max-w-2xl text-base leading-relaxed text-emerald-100/90 sm:text-lg ${
              i === 0 ? "lede" : ""
            }`}
          >
            {localize(locale, claim)}
          </p>
        ))}

        {sources.length > 0 ? (
          <div className="mt-5 max-w-2xl">
            <SourceMarks sources={sources} label={dict.sources} />
          </div>
        ) : null}

        {section.pullQuote ? (
          <blockquote className="pull-quote mt-10 max-w-2xl">
            {localize(locale, section.pullQuote)}
          </blockquote>
        ) : null}

        {section.link ? <CrossLink locale={locale} link={section.link} /> : null}

      {children && !whoProfits ? <div className="mt-12">{children}</div> : null}
    </div>
  );

  if (whoProfits) {
    return (
      <section
        id={section.id}
        className={`who-profits-scene relative${seamAbove ? " scene-seam scene-seam--emerald" : ""}`}
      >
        {/* WhoProfitsStage is a client component only so it can publish the beat
         * the reader has scrolled to; everything inside it stays server-rendered.
         * Copy and cards are layered into the same grid cell of the stage — the
         * copy leaves before the cards arrive, so they never compete for the
         * stage's one 100dvh. See ".who-profits-scene" in globals.css. */}
        <WhoProfitsStage>
          <div className="who-profits-plantation" aria-hidden />
          <div className={`who-profits-copy ${layout}`}>{content}</div>
          {children}
        </WhoProfitsStage>
      </section>
    );
  }

  if (pinned) {
    const [scene, stage] = planeAbove
      ? ["plane-carry", "plane-stage"]
      : [`staged-scene${firstStaged ? " staged-scene--first scene-seam" : ""}`, "staged-stage"];
    return (
      <section id={section.id} className={`relative ${scene}`}>
        <div className={`${stage} ${layout}`}>{content}</div>
      </section>
    );
  }

  return (
    <section
      id={section.id}
      className={`relative ${layout}${seamAbove ? " scene-seam scene-seam--emerald" : ""}`}
    >
      {content}
    </section>
  );
}

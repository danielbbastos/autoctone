/**
 * The who-profits cards carry cited figures, and the scene animates them in
 * from off-screen — so the thing worth pinning down is that every org's name, year
 * and fact reaches the accessibility tree regardless of the staging. Asserted
 * through roles and text, never classNames: the CSS owns the motion, this owns
 * the content contract.
 */
import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";
import { WhoProfits } from "@/components/WhoProfits";
import { PROFIT_ORGS } from "@/lib/organizations";
import type { Organization } from "@/lib/types";

// PROFIT_ORGS is a narrow `as const` union, so `since`/`facts` only exist on the
// members that declare them. Widening to the declared type is what the component
// receives anyway, and it lets the loops below read the optional fields.
const ORGS: readonly Organization[] = PROFIT_ORGS;

describe("WhoProfits", () => {
  it("renders one list item per organization", () => {
    render(<WhoProfits orgs={ORGS} locale="pt" />);
    expect(screen.getAllByRole("listitem")).toHaveLength(ORGS.length);
  });

  it("exposes every org's name as a heading, and links the ones with a site", () => {
    render(<WhoProfits orgs={ORGS} locale="pt" />);

    for (const org of ORGS) {
      const heading = screen.getByRole("heading", { name: new RegExp(org.name, "i") });
      expect(heading).toBeTruthy();
      if (org.site) {
        const link = within(heading).getByRole("link");
        expect(link.getAttribute("href")).toBe(org.site);
        expect(link.getAttribute("rel")).toContain("noopener");
      }
    }
  });

  it("renders each org's founding year and every cited fact value", () => {
    render(<WhoProfits orgs={ORGS} locale="pt" />);

    for (const org of ORGS) {
      if (org.since) {
        expect(screen.getAllByText(String(org.since)).length).toBeGreaterThan(0);
      }
      for (const fact of org.facts ?? []) {
        expect(screen.getAllByText(fact.labelPt).length).toBeGreaterThan(0);
        expect(screen.getAllByText(fact.value).length).toBeGreaterThan(0);
      }
    }
  });

  it("localizes labels and values to EN without dropping any fact", () => {
    render(<WhoProfits orgs={ORGS} locale="en" />);

    for (const fact of ORGS.flatMap((o) => o.facts ?? [])) {
      expect(screen.getAllByText(fact.labelEn ?? fact.labelPt).length).toBeGreaterThan(0);
      expect(screen.getAllByText(fact.valueEn ?? fact.value).length).toBeGreaterThan(0);
    }
  });

  it("carries a source footnote for every claim", () => {
    render(<WhoProfits orgs={ORGS} locale="pt" />);

    for (const org of ORGS) {
      for (const ref of org.claim.sources) {
        expect(
          screen.getAllByRole("link").some((a) => a.getAttribute("href") === `#source-${ref.id}`),
        ).toBe(true);
      }
    }
  });
});

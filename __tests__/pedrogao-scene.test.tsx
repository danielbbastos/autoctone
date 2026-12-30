import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { PedrogaoScene } from "@/components/PedrogaoScene";
import { SECTIONS } from "@/lib/narrative";

const beats = SECTIONS.find((s) => s.id === "fogo")!.fireBeats;

describe("PedrogaoScene", () => {
  it.each(["pt", "en"] as const)("exposes every caption as text (%s)", (locale) => {
    render(<PedrogaoScene beats={beats} locale={locale} />);
    for (const claim of Object.values(beats)) {
      expect(screen.getByText(claim[locale])).toBeTruthy();
    }
  });

  it("links the closing claim to its source and keeps the artwork out of the a11y tree", () => {
    render(<PedrogaoScene beats={beats} locale="pt" />);
    const hrefs = screen.getAllByRole("link").map((a) => a.getAttribute("href"));
    expect(hrefs).toContain("#source-cti2017");
    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });
});

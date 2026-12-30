/* The profit beat's card row — a sibling of OrgList, not a variant of it: this
 * is a horizontal grid with per-card animation hooks, and the two layouts share
 * no classNames worth branching. Staging lives in globals.css
 * (".who-profits-scene"); this component only supplies the structure, and each
 * card's beat comes from :nth-child, so there is no index bookkeeping here. */
import type { Organization } from "@/lib/types";
import { localize, pick, type Locale } from "@/lib/i18n";
import { SourceMarks } from "./SourceMarks";

export function WhoProfits({
  orgs,
  locale,
}: {
  orgs: readonly Organization[];
  locale: Locale;
}) {
  return (
    <div className="who-profits-wrap">
      <ul className="who-profits-cards">
        {orgs.map((org) => (
          <li key={org.slug} className="who-profits-card">
            <h3 className="font-display text-2xl font-semibold leading-tight text-emerald-50">
              {org.site ? (
                <a
                  href={org.site}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-cork/40 decoration-dotted underline-offset-4 transition hover:text-cork-soft hover:decoration-cork"
                >
                  {org.name}
                </a>
              ) : (
                org.name
              )}
            </h3>
            {org.since ? (
              <p className="mt-1 font-sans text-sm tabular-nums text-cork">{org.since}</p>
            ) : null}

            <p className="mt-4 text-sm leading-relaxed text-emerald-100/80">
              {localize(locale, org.claim)}
            </p>
            <SourceMarks sources={org.claim.sources} />

            {org.facts ? (
              // mt-auto pins the figures to the foot of the card, so the three
              // cards line their numbers up however tall their prose runs.
              <dl className="mt-auto grid gap-2 pt-6">
                {org.facts.map((fact) => (
                  <div
                    key={fact.labelPt}
                    className="rounded-lg border border-emerald-700/40 bg-emerald-950/60 p-3"
                  >
                    <dt className="text-[0.7rem] font-medium uppercase tracking-wide text-emerald-300/60">
                      {pick(locale, fact.labelPt, fact.labelEn)}
                    </dt>
                    <dd className="mt-1 font-display text-lg font-semibold tabular-nums text-cork-soft">
                      {pick(locale, fact.value, fact.valueEn)}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}

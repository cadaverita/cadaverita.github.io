import Emblem from "@/components/compendium/Emblem";
import HiddenCode from "@/components/compendium/HiddenCode";
import HiddenMoth from "@/components/compendium/HiddenMoth";
import Specimen from "@/components/compendium/Specimen";
import { readEntries } from "@/lib/entries";
import { hiddenCode } from "@/lib/source";

export default function BestiaryPage() {
  const entries = readEntries("bestiary");
  const first = entries.find((entry) => entry.specimen); // its moth is the one that can be caught
  if (!first) throw new Error("The bestiary needs a creature with `specimen: true` in its header: a moth sits in its case, and without it the hunt cannot be finished.");

  return (
    <>
      <HiddenCode source={hiddenCode("lib/art.ts")} />
      <main className="page bestiary">
        <h1 className="bk">Bestiary</h1>
        <HiddenMoth moth={3} spot={1} />
        {entries.map(({ slug, date, title, facts, html, specimen, emblem, note }) => (
          <article key={slug} className={specimen ? "entry case" : "entry"}>
            <div>
              {date && <p className="red">{date}</p>}
              <h2>{title}</h2>
              {facts.length > 0 && (
                <dl>
                  {facts.map(([label, value]) => (
                    <div key={label}>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              )}
              {html && <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />}
            </div>
            {specimen && <Specimen hunted={slug === first.slug} />}
            {(emblem || note) && (
              <div className="aside">
                {emblem && <Emblem name={emblem} />}
                {note && <p className="note q bk">{note}</p>}
              </div>
            )}
          </article>
        ))}
        <HiddenMoth moth={3} spot={0} />
        <HiddenMoth moth={3} spot={2} />
      </main>
    </>
  );
}

import Emblem from "@/components/compendium/Emblem";
import HiddenCode from "@/components/compendium/HiddenCode";
import HiddenMoth from "@/components/compendium/HiddenMoth";
import { readEntries } from "@/lib/entries";
import { hiddenCode } from "@/lib/source";

export default function DiaryPage() {
  const entries = readEntries("diary");
  if (entries.length < 2) throw new Error("The diary needs at least two entries: a moth sits beside the second one, and without it the hunt cannot be finished.");

  return (
    <>
      <HiddenCode source={hiddenCode("lib/dissolve.ts")} />
      <main className="page diary">
        <h1 className="bk">Diary</h1>
        <HiddenMoth moth={2} spot={1} />
        {entries.map(({ slug, date, title, html, emblem, note }, i) => (
          <article key={slug} className="entry">
            <div>
              {date && <p className="red">{date}</p>}
              <h2>{title}</h2>
              <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
            </div>
            {(emblem || note || i === 1) && (
              <div className="aside">
                {emblem && <Emblem name={emblem} />}
                {note && <p className="note q bk">{note}</p>}
                {i === 1 && <HiddenMoth moth={2} spot={0} />}
              </div>
            )}
          </article>
        ))}
        <HiddenMoth moth={2} spot={2} />
      </main>
    </>
  );
}

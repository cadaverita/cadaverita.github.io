import BigSigil from "@/components/compendium/BigSigil";
import Contents from "@/components/compendium/Contents";
import HiddenCode from "@/components/compendium/HiddenCode";
import HiddenMoth from "@/components/compendium/HiddenMoth";
import ReturnLink from "@/components/compendium/ReturnLink";
import { hiddenCode } from "@/lib/source";

export default function FrontPage() {
  return (
    <>
      <HiddenCode source={hiddenCode("lib/runes.ts")} />
      <main className="page home">
        <div>
          <h1 className="bk">
            Hûr
            <br />
            <span className="red">Al-‘În</span>
          </h1>
          <p className="slogan">
            <span className="bk">Crafted with melancholy and precision.</span>
          </p>
          <p className="q">
            <span className="bk">Computer scientist</span>
          </p>
          <Contents />
          <ReturnLink />
        </div>
        <BigSigil />
        <HiddenMoth moth={0} style={{ right: -6, bottom: 26 }} />
      </main>
    </>
  );
}

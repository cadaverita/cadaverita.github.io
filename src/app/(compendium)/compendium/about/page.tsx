import HiddenCode from "@/components/compendium/HiddenCode";
import HiddenMoth from "@/components/compendium/HiddenMoth";
import NervousSystem from "@/components/compendium/NervousSystem";
import PlainAbout from "@/components/compendium/PlainAbout";
import { hiddenCode } from "@/lib/source";

export default function AboutPage() {
  return (
    <>
      <HiddenCode source={hiddenCode("lib/nerves.ts")} />
      <main className="page about">
        <HiddenMoth moth={6} spot={0} />
        <h2 className="bk">About</h2>
        <NervousSystem>
          <PlainAbout />
        </NervousSystem>
        <HiddenMoth moth={6} spot={1} />
        <HiddenMoth moth={6} spot={2} />
      </main>
    </>
  );
}

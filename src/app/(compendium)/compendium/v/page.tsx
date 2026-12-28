import ChapterV from "@/components/compendium/ChapterV";
import HiddenCode from "@/components/compendium/HiddenCode";
import { hiddenCode } from "@/lib/source";

export default function SealedPage() {
  return (
    <>
      <HiddenCode source={hiddenCode("lib/reveal.ts")} />
      <ChapterV />
    </>
  );
}

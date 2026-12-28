import HiddenCode from "@/components/compendium/HiddenCode";
import Works from "@/components/compendium/Works";
import { hiddenCode } from "@/lib/source";

export default function WorksPage() {
  return (
    <>
      <HiddenCode source={hiddenCode("components/compendium/WorksRing.tsx")} />
      <main className="page works">
        <Works />
      </main>
    </>
  );
}

import { getTicker } from "@/lib/telemetry";
import { Tickbar } from "@/components/shell/Tickbar";
import { Hero } from "@/components/hero/Hero";
import { StarTrail } from "@/components/hero/StarTrail";
import { BgMap } from "@/components/map/BgMap";
import { SystemMapSection } from "@/components/map/SystemMapSection";
import { WorkSection } from "@/components/cards/WorkSection";
import { StorySection } from "@/components/story/StorySection";
import { EducationSection } from "@/components/education/EducationSection";
import { HackathonsSection } from "@/components/hackathons/HackathonsSection";
import { MethodsSection } from "@/components/methods/MethodsSection";
import { StatuslineShowcase } from "@/components/statusline-showcase/StatuslineShowcase";
import { LifeSection } from "@/components/life/LifeSection";
import { Motto } from "@/components/motto";
import { JsonLd } from "@/components/primitives/JsonLd";
import { siteGraph } from "@/lib/jsonld";

/**
 * Home. Layering (the v0.7 fix): BgMap is a fixed canvas at z-0, StarTrail a fixed canvas
 * at z-3, and the page content sits between them at z-1 (`relative z-[1]`) so the blurred
 * twin reads *behind* everything. Sections land in proposal order; 005+ add the rest.
 */
export default function Home() {
  const ticker = getTicker();
  return (
    <>
      <JsonLd data={siteGraph()} />
      <BgMap />
      <StarTrail />
      <main className="relative z-[1]">
        <Tickbar items={ticker} />
        <Hero />
        <SystemMapSection />
        <WorkSection />
        <StorySection />
        <EducationSection />
        <HackathonsSection />
        <MethodsSection />
        <StatuslineShowcase />
        <LifeSection />
        <Motto />
      </main>
    </>
  );
}

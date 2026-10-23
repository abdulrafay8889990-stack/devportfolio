import { Hero } from "@/components/home/Hero";
import { AboutSnapshot } from "@/components/home/AboutSnapshot";
import { TechMarquee } from "@/components/home/TechMarquee";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { StoryLine } from "@/components/home/StoryLine";
import { ExperienceSection } from "@/components/home/ExperienceSection";
import { Capabilities } from "@/components/home/Capabilities";
import { Process } from "@/components/home/Process";
import { Architecture } from "@/components/home/Architecture";
import { Cinematic } from "@/components/home/Cinematic";
import { Education } from "@/components/home/Education";
import { Strengths } from "@/components/home/Strengths";
import { CTASection } from "@/components/home/CTASection";

export default function HomePage() {
  return (
    <>
      <Hero />
      <div className="relative z-10">
        <StoryLine>
          <AboutSnapshot />
          <TechMarquee />
          <FeaturedWork />
        </StoryLine>
        <ExperienceSection />
        <Capabilities />
        <Process />
        <Architecture />
        <Cinematic />
        <Education />
        <Strengths />
        <CTASection />
      </div>
    </>
  );
}

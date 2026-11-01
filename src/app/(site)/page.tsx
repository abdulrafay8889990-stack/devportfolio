import { Hero } from "@/components/home/Hero";
import { AboutSnapshot } from "@/components/home/AboutSnapshot";
import { TechMarquee } from "@/components/home/TechMarquee";
import { FeaturedWork } from "@/components/home/FeaturedWork";
import { StoryLine } from "@/components/home/StoryLine";
import { Capabilities } from "@/components/home/Capabilities";
import { Process } from "@/components/home/Process";
import { Architecture } from "@/components/home/Architecture";
import { Cinematic } from "@/components/home/Cinematic";
import { Strengths } from "@/components/home/Strengths";
import { WhyWorkWithMe } from "@/components/home/WhyWorkWithMe";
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
        <Capabilities />
        <Process />
        <Architecture />
        <Cinematic />
        <Strengths />
        <WhyWorkWithMe />
        <CTASection />
      </div>
    </>
  );
}

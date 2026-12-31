import fs from "node:fs";
import path from "node:path";
import { Navbar360 } from "@/components/Navbar360";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { HeroSection } from "@/components/HeroSection";
import { AboutSection } from "@/components/AboutSection";
import { SkillsSection } from "@/components/SkillsSection";
import { ProjectsSection } from "@/components/ProjectsSection";
import { ExperienceSection } from "@/components/ExperienceSection";
import { ContactSection } from "@/components/ContactSection";
import { EarthHorizonBackdrop } from "@/components/EarthHorizonBackdrop";
import { Footer } from "@/components/Footer";
import { FloatingCompanion } from "@/components/FloatingCompanion";

export default function HomePage() {
  const modelPath = path.join(process.cwd(), "public", "models", "robot.glb");
  const hasCustomModel = fs.existsSync(modelPath);

  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[var(--bg-primary)] text-[var(--text-primary)] theme-transition">
      <Navbar360 />
      <ThemeSwitcher />
      <FloatingCompanion />
      <HeroSection hasCustomModel={hasCustomModel} />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <div className="relative w-full overflow-hidden">
        <EarthHorizonBackdrop />
        <ContactSection />
        <Footer />
      </div>
    </main>
  );
}

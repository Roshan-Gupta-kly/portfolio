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
import { Footer } from "@/components/Footer";

export default function HomePage() {
  const modelPath = path.join(process.cwd(), "public", "models", "robot.glb");
  const hasCustomModel = fs.existsSync(modelPath);

  return (
    <main className="relative min-h-screen w-full overflow-x-clip bg-[#050505] text-[#F5F2F2]">
      <Navbar360 />
      <ThemeSwitcher />
      <HeroSection hasCustomModel={hasCustomModel} />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <ExperienceSection />
      <ContactSection />
      <Footer />
    </main>
  );
}

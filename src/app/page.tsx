"use client";

import { motion, MotionConfig, useScroll, useSpring } from "framer-motion";
import { Briefcase, GraduationCap, Layers, MessageSquare, Moon, Sparkles, Sun, User, X, FolderKanban } from "lucide-react";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { flushSync } from "react-dom";
import { ChatAssistant } from "@/components/portfolio/chat-assistant";
import { About, Contact, Education, Experience, Hero, Projects, Skills, TechBands } from "@/components/portfolio/sections";
import { cn } from "@/lib/utils";

const StackScene = dynamic(() => import("@/components/portfolio/stack-scene"), { ssr: false });

const NAV = [
  { label: "About", icon: User },
  { label: "Skills", icon: Layers },
  { label: "Experience", icon: Briefcase },
  { label: "Education", icon: GraduationCap },
  { label: "Projects", icon: FolderKanban },
  { label: "Contact", icon: MessageSquare },
];

export default function PortfolioPage() {
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [section, setSection] = useState("");

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });

  // Whatever holds the middle of the screen sets the page colour and the dock highlight.
  useEffect(() => {
    const seen = new IntersectionObserver(
      (entries) =>
        entries.forEach(({ isIntersecting, target }) => {
          if (!isIntersecting) return;
          const { field } = (target as HTMLElement).dataset;
          if (field) document.documentElement.dataset.field = field;
          if (target.id) setSection(target.id);
        }),
      { rootMargin: "-50% 0px -49.9% 0px" }
    );
    document.querySelectorAll("[data-field], main > [id]").forEach((el) => seen.observe(el));
    return () => seen.disconnect();
  }, []);

  // The new theme opens as a circle from the button.
  const toggleTheme = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next = theme === "light" ? "dark" : "light";
    const apply = () => {
      document.documentElement.classList.toggle("dark", next === "dark");
      flushSync(() => setTheme(next));
    };
    const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
    if (!doc.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return apply();
    const r = e.currentTarget.getBoundingClientRect();
    document.documentElement.style.setProperty("--tx", `${r.left + r.width / 2}px`);
    document.documentElement.style.setProperty("--ty", `${r.top + r.height / 2}px`);
    doc.startViewTransition(apply);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div aria-hidden className="field fixed inset-0" />
      <StackScene theme={theme} />

      <motion.div className="fixed inset-x-0 top-0 z-50 h-1.5 bg-foreground" style={{ scaleX, originX: 0 }} />

      <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 pt-6 md:px-10">
        <a href="#hero" className="title text-lg">RAJEEL Sddiqui</a>
      </header>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "light" ? "Use dark theme" : "Use light theme"}
        className="key fixed right-5 top-5 z-50 h-11 w-11 [--depth:4px] md:right-10"
      >
        {theme === "light" ? <Moon size={19} /> : <Sun size={19} />}
      </button>

      <main className="relative overflow-x-clip">
        <Hero />
        <About />
        <Skills />
        <TechBands />
        <Experience />
        <Education />
        <Projects />
        <Contact />
      </main>

      <motion.nav
        aria-label="Main"
        initial={{ y: 110, x: "-50%" }}
        animate={{ y: 0, x: "-50%" }}
        transition={{ delay: 1, type: "spring", stiffness: 180, damping: 20 }}
        className="fixed bottom-3 left-1/2 z-50 flex items-center gap-0.5 whitespace-nowrap rounded-[1.4rem] bg-foreground p-1.5 text-background md:bottom-4"
      >
        {NAV.map(({ label, icon: Icon }) => {
          const active = section === label.toLowerCase();
          return (
            <a
              key={label}
              href={`#${label.toLowerCase()}`}
              aria-label={label}
              aria-current={active ? "location" : undefined}
              className={cn(
                "relative flex h-11 w-11 items-center justify-center rounded-2xl font-medium transition-[color,transform] duration-200 hover:-translate-y-1 lg:w-auto lg:px-4",
                active ? "text-foreground" : "text-background/75 hover:text-background"
              )}
            >
              {active && <motion.span layoutId="dock" className="absolute inset-0 rounded-2xl bg-background" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <Icon aria-hidden className="relative h-5 w-5 lg:hidden" />
              <span className="relative hidden lg:inline">{label}</span>
            </a>
          );
        })}
        <button
          type="button"
          onClick={() => setIsChatOpen(!isChatOpen)}
          aria-expanded={isChatOpen}
          aria-label={isChatOpen ? "Close AI assistant" : "Ask AI Assistant"}
          className="ml-1 flex h-11 w-11 items-center justify-center gap-2 rounded-2xl bg-primary font-semibold text-primary-foreground transition-transform hover:-translate-y-1 lg:w-auto lg:px-4"
        >
          {isChatOpen ? <X aria-hidden className="h-5 w-5" /> : <Sparkles aria-hidden className="h-5 w-5" />}
          <span className="hidden lg:inline">Ask AI Assistant</span>
        </button>
      </motion.nav>

      <ChatAssistant isChatOpen={isChatOpen} setIsChatOpen={setIsChatOpen} />
    </MotionConfig>
  );
}

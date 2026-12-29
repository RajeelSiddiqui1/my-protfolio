"use client";

import { AnimatePresence, motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Award, BookOpen, Cloud, Database, Download, Github, Globe, GraduationCap, Linkedin, Mail, Phone, Server, Zap,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useRef, useState } from "react";
import { PlaceHolderImages, ProfileImage } from "@/lib/placeholder-images";
import { cn } from "@/lib/utils";
import { LetterLine, Magnetic, ScrollWords, TiltCard, VelocityBand } from "./motion";

/*
 * data-pose  -> where the 3D stack sits (stack-scene.tsx)
 * data-field -> page colour while the element holds the middle of the screen (page.tsx)
 * The 3D canvas is z-5: the hero name sits under it, everything else is z-10 above it.
 */

const ease = [0.16, 1, 0.3, 1] as const;
const spring = { type: "spring", stiffness: 260, damping: 28 } as const;

function SectionHeader({ title, className }: { title: string; className?: string }) {
  return (
    <h2 aria-label={title} className={cn("display text-[clamp(2.1rem,6.4vw,5.5rem)]", className)}>
      <span aria-hidden className="block [perspective:900px]">
        {title.split(" ").map((word, i) => (
          <motion.span
            key={word}
            className="mr-[0.24em] inline-block"
            initial={{ opacity: 0, rotateX: -90, y: "0.5em" }}
            whileInView={{ opacity: 1, rotateX: 0, y: 0 }}
            viewport={{ once: true, margin: "0px 0px -60px 0px" }}
            transition={{ duration: 0.9, delay: i * 0.1, ease }}
            style={{ transformOrigin: "50% 100%" }}
          >
            {word}
          </motion.span>
        ))}
      </span>
    </h2>
  );
}

/* ------------------------------------------------------------------ Hero */

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const first = useTransform(scrollYProgress, [0, 1], ["0%", "-22%"]);
  const second = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  // Letters near the pointer hop.
  const lift = (root: HTMLElement, x: number, y: number) =>
    root.querySelectorAll<HTMLElement>(".letter").forEach((el) => {
      const r = el.getBoundingClientRect();
      const d = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
      el.style.setProperty("--lift", Math.max(0, 1 - d / (r.height * 1.1)).toFixed(3));
    });

  return (
    <section
      ref={ref}
      id="hero"
      data-pose="hero"
      data-field="hero"
      onPointerMove={(e) => e.pointerType === "mouse" && lift(e.currentTarget, e.clientX, e.clientY)}
      onPointerLeave={(e) => lift(e.currentTarget, -9999, -9999)}
      className="flex min-h-[100svh] flex-col px-5 pb-28 pt-24 md:px-10"
    >
      <h1 aria-label="Muhammad Rajeel" className="display cursor-default whitespace-nowrap text-[min(11.7vw,25svh)] !leading-[0.95]">
        <motion.div style={{ x: first }}><LetterLine text="Muhammad" delay={0.1} /></motion.div>
        <motion.div style={{ x: second }}><LetterLine text="Rajeel" delay={0.35} /></motion.div>
      </h1>

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.9, ease }}
        className="relative z-10 mt-auto flex flex-col gap-6 pt-8 sm:flex-row sm:items-end"
      >
        <div className="portrait relative h-28 w-28 shrink-0 overflow-hidden rounded-[1.75rem] md:h-36 md:w-36">
          <Image src={ProfileImage.imageUrl} alt={ProfileImage.description} fill priority sizes="144px" className="object-cover" data-ai-hint={ProfileImage.imageHint} />
        </div>
        <div>
          <p className="title text-xl md:text-2xl">Full-Stack Developer</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Magnetic>
              <a href="/rajeel.pdf" download className="key key-md key-solid"><Download className="h-4 w-4" /> Download CV</a>
            </Magnetic>
            <Magnetic>
              <a href="https://github.com/RajeelSiddiqui1/" target="_blank" rel="noopener noreferrer" className="key key-md"><Github className="h-4 w-4" /> GitHub Profile</a>
            </Magnetic>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ----------------------------------------------------------------- About */

export function About() {
  return (
    <section id="about" data-pose="about" data-field="paper" className="wrap relative z-10 py-28 md:py-40">
      <SectionHeader title="The Vision" />
      <ScrollWords
        className="mt-10 max-w-[30ch] text-[1.7rem] font-medium leading-[1.3] tracking-tight md:text-[2.6rem] md:leading-[1.22]"
        parts={[
          { text: "Specializing in" },
          { text: "React, Next.js,Laravel.", strong: true },
          { text: "I focus on building intelligent systems that prioritize user experience and technical excellence." },
        ]}
      />
      <div className="mt-20 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <TiltCard className="rounded-[2rem] bg-clay-gold p-7 md:p-10">
          <Award className="h-10 w-10" />
          <h3 className="title mt-10 text-2xl md:text-4xl">TechWaze 3rd Position</h3>
          <p className="mt-4 max-w-[52ch] text-lg leading-relaxed">
            Secured 3rd position in TechWaze competition at Aptech. I was responsible for the AI development for the team.
          </p>
        </TiltCard>
        <TiltCard className="rounded-[2rem] bg-clay-violet p-7 md:p-10">
          <Zap className="h-10 w-10" />
          <h3 className="title mt-10 text-2xl md:text-3xl">Intelligence + Logic</h3>
          <p className="mt-4 text-lg leading-relaxed">Merging Agentic AI with robust backend architecture.</p>
        </TiltCard>
      </div>
    </section>
  );
}

/* ---------------------------------------------------------------- Skills */

// Order matters: it matches the slabs of the 3D stack from top to bottom.
const SKILLS = [
  { title: "Frontend & UI", field: "pink", icon: Globe, skills: ["HTML", "CSS", "JavaScript", "Bootstrap", "Reactjs", "Shadcn", "Aceternity", "DaisyUI"] },
  { title: "Backend & Full Stack", field: "violet", icon: Server, skills: ["Node", "Python", "Nextjs", "MERN"] },
  { title: "Databases & AI", field: "mint", icon: Database, skills: ["MySQL", "MONGODB", "GENAI"] },
  { title: "DevOps & Cloud", field: "gold", icon: Cloud, skills: ["VPS", "AWS", "Docker", "K8s", "Jenkins", "ECR + ECS", "Github Actions", "Git", "GitHub", "Postman"] },
];

export function Skills() {
  return (
    <section id="skills" data-pose="skills" className="wrap relative z-10">
      {SKILLS.map(({ title, icon: Icon, skills, field }, layer) => (
        <div key={title} data-layer={layer} data-field={field} className="flex min-h-[100svh] flex-col justify-end pb-32 lg:justify-center lg:pb-0">
          {layer === 0 && <SectionHeader title="Skills" className="mb-10 lg:mb-14" />}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ margin: "-22% 0px -22% 0px" }}
            transition={{ duration: 0.6, ease }}
            className="lg:max-w-[46%]"
          >
            <h3 className="title flex items-center gap-4 text-2xl md:text-4xl">
              <Icon className="h-8 w-8 shrink-0 md:h-10 md:w-10" /> {title}
            </h3>
            <ul className="mt-7 flex flex-wrap gap-x-2.5 gap-y-4">
              {skills.map((s) => <li key={s} className="key cursor-default px-4 py-2.5 md:px-5 md:py-3 md:text-lg">{s}</li>)}
            </ul>
          </motion.div>
        </div>
      ))}
    </section>
  );
}

const TECH = Array.from(new Set(PlaceHolderImages.flatMap((p) => p.technologies ?? [])));

export function TechBands() {
  const half = Math.ceil(TECH.length / 2);
  return (
    <div data-pose="hidden" data-field="paper" className="relative z-10 overflow-x-clip py-28">
      <VelocityBand items={TECH.slice(0, half)} className="-mx-4 rotate-[3deg] bg-clay-pink py-4" />
      <VelocityBand items={TECH.slice(half)} speed={-40} className="-mx-4 -mt-10 -rotate-[2.5deg] bg-foreground py-4 text-background" />
    </div>
  );
}

/* ------------------------------------------------------------ Experience */

const JOBS = [
  {
    title: "MN Enterprises", clay: "bg-clay-violet", period: "Jan 2025 - Present", role: "Full Stack Developer",
    bullets: [
      "Developing dynamic web pages with Laravel Blade, Nextjs and MERN stack.",
      "Integrating backend data with frontend views.",
      "Writing clean, efficient and scalable code.",
      "Collaborating to implement and enhance features.",
    ],
  },
  {
    title: "Genentech Solutions", clay: "bg-clay-mint", period: "Oct 2024 – Dec 2024, 3 months", role: "Full-Stack Developer",
    bullets: [
      "Working as a Full-Stack Developer at Genentech Solutions",
      "Using Django for back-end development",
      "Using Next.js for front-end development",
      "Creating RESTful APIs",
      "Optimizing application performance",
    ],
  },
  {
    title: "Hakam Techsoul", clay: "bg-clay-gold", period: "Aug 2024 – Sep 2024, 2 months", role: "React Developer",
    bullets: [
      "Worked as a React Developer at Hakam Techsoul",
      "Built static user interfaces using React and JSX",
      "Collaborated with designers to enhance UX",
      "Improved application performance",
    ],
  },
];

function JobCard({ job, index, progress }: { job: (typeof JOBS)[number]; index: number; progress: MotionValue<number> }) {
  // Cards already read sink back while the next one lands on top.
  const start = index / JOBS.length;
  const depth = JOBS.length - 1 - index;
  const scale = useTransform(progress, [start, 1], [1, 1 - depth * 0.05]);
  const rotateX = useTransform(progress, [start, 1], [0, depth * -3]);

  return (
    <li className="pb-10 lg:sticky lg:pb-0" style={{ top: `${5.5 + index * 1.75}rem` }}>
      <motion.article
        style={{ scale, rotateX, transformPerspective: 1400, transformOrigin: "50% 0%" }}
        className={cn("grid gap-8 rounded-[2.25rem] p-7 md:p-12 lg:min-h-[62vh] lg:grid-cols-[1fr_1.1fr] lg:gap-16", job.clay)}
      >
        <div className="flex flex-col">
          <h3 className="display text-[1.9rem] md:text-5xl">{job.title}</h3>
          <p className="title mt-5 text-lg md:text-2xl">{job.role}</p>
          <p className="mt-2 text-lg lg:mt-auto">{job.period}</p>
        </div>
        <ul className="self-end">
          {job.bullets.map((b) => (
            <li key={b} className="border-t border-foreground/25 py-4 text-lg leading-snug transition-[padding] duration-300 hover:pl-3">{b}</li>
          ))}
        </ul>
      </motion.article>
    </li>
  );
}

export function Experience() {
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section id="experience" data-pose="hidden" data-field="paper" className="wrap relative z-10 py-20">
      <SectionHeader title="Work Experience" />
      <ol ref={ref} className="mt-14 lg:space-y-[28vh]">
        {JOBS.map((job, i) => <JobCard key={job.title} job={job} index={i} progress={scrollYProgress} />)}
      </ol>
    </section>
  );
}

/* ------------------------------------------------------------- Education */

const EDUCATION = [
  { title: "Diploma in Web Development", clay: "bg-clay-pink", institution: "Aptech", status: "4Th of 6th Semeter", icon: GraduationCap },
  { title: "Intermediate (ICS)", clay: "bg-clay-violet", institution: "Completed 1st Year", desc: "Specialized in Computer Science.", icon: BookOpen },
  { title: "Hifz-ul-Quran", clay: "bg-clay-gold", institution: "Completed", status: "2021", icon: Award },
  { title: "Matriculation", clay: "bg-clay-mint", institution: "Alkamran Public School", status: "2022 - 2024", icon: GraduationCap },
];

export function Education() {
  return (
    <section id="education" data-pose="hidden" data-field="mint" className="wrap relative z-10 flex flex-col justify-center py-28 lg:min-h-[100svh]">
      <SectionHeader title="Education" />
      <div className="mt-14 flex flex-col gap-4 lg:h-[24rem] lg:flex-row">
        {EDUCATION.map(({ title, institution, status, desc, clay, icon: Icon }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, rotateY: -80 }}
            whileInView={{ opacity: 1, rotateY: 0 }}
            viewport={{ once: true, margin: "0px 0px -60px 0px" }}
            transition={{ duration: 1, delay: i * 0.12, ease }}
            style={{ transformPerspective: 1200, transformOrigin: "0% 50%" }}
            className={cn("edu flex min-w-0 flex-col rounded-[2rem] p-6 lg:flex-1 lg:basis-0 lg:p-7", clay)}
          >
            <Icon className="edu-icon h-10 w-10" />
            <h3 className="title mt-8 text-xl lg:mt-auto">{title}</h3>
            <p className="mt-3 text-lg font-medium leading-snug">{institution}</p>
            {status && <p className="mt-1">{status}</p>}
            {desc && <p className="mt-1">{desc}</p>}
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- Projects */

const categories = ["All", "Frontend", "Full Stack", "AI", "Mobile App"];

export function Projects() {
  const [category, setCategory] = useState("All");
  const [index, setIndex] = useState(0);
  const projects = useMemo(
    () => (category === "All" ? PlaceHolderImages : PlaceHolderImages.filter((p) => p.category === category)),
    [category]
  );
  const go = (i: number) => setIndex(Math.max(0, Math.min(projects.length - 1, i)));

  return (
    <section id="projects" data-pose="hidden" data-field="violet" className="relative z-10 overflow-x-clip pb-28 pt-14">
      <div className="wrap flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
        <SectionHeader title="Projects" />
        <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-1">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              aria-pressed={category === cat}
              onClick={() => { setCategory(cat); setIndex(0); }}
              className={cn("relative rounded-full px-4 py-2 font-semibold transition-colors", category === cat ? "text-background" : "hover:bg-foreground/10")}
            >
              {category === cat && <motion.span layoutId="filter" className="absolute inset-0 rounded-full bg-foreground" transition={spring} />}
              <span className="relative">{cat}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Coverflow: drag, use the arrows, click a side card or pick a name below. */}
      <motion.div
        role="group"
        aria-roledescription="carousel"
        aria-label="Projects"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(index + 1);
          if (e.key === "ArrowLeft") go(index - 1);
        }}
        onPanEnd={(_, info) => {
          if (Math.abs(info.offset.x) < Math.abs(info.offset.y)) return;
          if (info.offset.x < -50 || info.velocity.x < -400) go(index + 1);
          else if (info.offset.x > 50 || info.velocity.x > 400) go(index - 1);
        }}
        className="relative mt-8 h-[41rem] touch-pan-y select-none [perspective:1500px] lg:h-[27rem]"
      >
        <AnimatePresence initial={false}>
          {projects.map((project, i) => {
            const offset = i - index;
            const away = Math.abs(offset);
            if (away > 2) return null;
            const active = offset === 0;
            return (
              <motion.article
                key={project.id}
                aria-hidden={!active}
                initial={{ opacity: 0, x: `${offset * 80}%`, z: -900, rotateY: offset * -50 }}
                animate={{ opacity: away === 2 ? 0.5 : 1, x: `${offset * (away === 2 ? 58 : 70)}%`, z: away * -320, rotateY: Math.sign(offset) * -42 }}
                exit={{ opacity: 0, z: -900, transition: { duration: 0.25 } }}
                transition={spring}
                onClick={() => !active && go(i)}
                style={{ zIndex: 10 - away }}
                className={cn(
                  "group absolute inset-y-0 left-1/2 -ml-[min(44vw,30rem)] flex w-[min(88vw,60rem)] flex-col overflow-hidden rounded-[2rem] bg-card lg:flex-row",
                  !active && "cursor-pointer"
                )}
              >
                <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-muted lg:aspect-auto lg:w-[56%]">
                  <Image
                    src={project.imageUrl}
                    alt={project.description}
                    fill
                    draggable={false}
                    sizes="(min-width: 1024px) 540px, 88vw"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
                    data-ai-hint={project.imageHint}
                  />
                </div>
                <div className="flex min-h-0 flex-1 flex-col p-5 lg:p-8">
                  <p className="font-semibold text-secondary">{project.category}</p>
                  <h3 className="title mt-1 text-lg lg:text-2xl">{project.title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-muted-foreground">{project.description}</p>
                  <ul className="mt-3 flex flex-wrap gap-x-3 text-sm font-medium">
                    {project.technologies?.map((t) => <li key={t}>{t}</li>)}
                  </ul>
                  <div className="mt-auto flex gap-3 pb-1 pt-4">
                    {project.liveLink && (
                      <a href={project.liveLink} tabIndex={active ? 0 : -1} target="_blank" rel="noopener noreferrer" aria-label={`Live: ${project.title}`} className={cn("key key-sm key-solid", !active && "pointer-events-none")}>
                        Live <ArrowUpRight className="h-4 w-4" />
                      </a>
                    )}
                    {project.githubLink && (
                      <a href={project.githubLink} tabIndex={active ? 0 : -1} target="_blank" rel="noopener noreferrer" aria-label={`GitHub: ${project.title}`} className={cn("key key-sm [--key:hsl(var(--muted))]", !active && "pointer-events-none")}>
                        <Github className="h-4 w-4" /> GitHub
                      </a>
                    )}
                  </div>
                </div>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </motion.div>

      <div className="wrap mt-6 flex flex-col items-center gap-7">
        <div className="flex items-center gap-4">
          <button type="button" aria-label="Previous project" disabled={index === 0} onClick={() => go(index - 1)} className="key h-12 w-14 disabled:opacity-40"><ArrowLeft className="h-5 w-5" /></button>
          <span aria-live="polite" className="title min-w-[5ch] text-center">{index + 1} / {projects.length}</span>
          <button type="button" aria-label="Next project" disabled={index === projects.length - 1} onClick={() => go(index + 1)} className="key h-12 w-14 disabled:opacity-40"><ArrowRight className="h-5 w-5" /></button>
        </div>
        <ul className="hidden max-w-5xl flex-wrap justify-center gap-1 md:flex">
          {projects.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                aria-current={i === index}
                onClick={() => go(i)}
                className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors", i === index ? "bg-foreground text-background" : "hover:bg-foreground/10")}
              >
                {p.title}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* --------------------------------------------------------------- Contact */

const CONTACT = [
  { icon: Mail, label: "Email", href: "mailto:rajeelsiddiqui3@gmail.com" },
  { icon: Linkedin, label: "LinkedIn", href: "https://www.linkedin.com/in/rajeel-siddiqui-60532529b/" },
  { icon: Github, label: "GitHub", href: "https://github.com/RajeelSiddiqui1/" },
  { icon: Phone, label: "Call", href: "tel:03300644215" },
];

export function Contact() {
  return (
    <footer id="contact" data-pose="contact" data-field="end" className="relative z-10 flex min-h-[100svh] flex-col justify-end px-5 pb-28 pt-[44svh] md:px-10 lg:pt-28">
      <SectionHeader title="Let's Connect" className="lg:max-w-[6ch] lg:text-[clamp(4rem,8.2vw,8rem)]" />
      <ul className="mt-10 grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-4 lg:w-[52%]">
        {CONTACT.map(({ icon: Icon, label, href }) => (
          <li key={label}>
            <a
              href={href}
              className="key h-28 w-full !flex-col !items-start !justify-between p-4 text-lg [--depth:10px] md:h-32 md:p-5"
              {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            >
              <Icon className="h-7 w-7" /> {label}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-12 flex flex-col justify-between gap-2 sm:flex-row">
        <p className="font-semibold">03300644215 / 03718004041</p>
        <p>© 2026 Muhammad Rajeel Siddiqui • Engineered with Passion</p>
      </div>
    </footer>
  );
}

// Content schemas — one definition shared by the site, the dashboard and the admin API.
import { z } from "zod";

const text = z.string().trim();
const optionalText = z.string().trim().default("");
const urlOrEmpty = z
  .string()
  .trim()
  .refine((v) => v === "" || /^(https?:\/\/|mailto:|\/)/.test(v), "Must start with https://, mailto: or /")
  .default("");

export const socialPlatforms = ["linkedin", "github", "instagram", "whatsapp", "x", "facebook", "youtube", "dribbble", "behance", "website", "other"] as const;

export const profileSchema = z.object({
  name: text.min(1),
  role: text.min(1),
  location: optionalText,
  email: z.email(),
  phone: optionalText,
  showPhone: z.boolean().default(false),
  availability: optionalText,
  summary: text.min(1),
  // Headline numbers on the home and About pages, e.g. { value: "41+", label: "Projects delivered" }.
  stats: z.array(z.object({ value: text.min(1), label: text.min(1) })).default([]),
  resumePdf: optionalText,
  photo: z.object({ src: text.min(1), width: z.number().int().positive(), height: z.number().int().positive() }),
  // Hero portrait (home page). Defaults to the shipped editorial cutout.
  heroPhoto: z
    .object({ src: text.min(1), width: z.number().int().positive(), height: z.number().int().positive() })
    .default({ src: "/images/profile-editorial", width: 1145, height: 1374 }),
  // About-page portrait. Defaults to the shipped editorial image.
  aboutPhoto: z
    .object({ src: text.min(1), width: z.number().int().positive(), height: z.number().int().positive() })
    .default({ src: "/images/about-editorial", width: 1122, height: 1402 }),
  socials: z.array(
    z.object({
      platform: z.enum(socialPlatforms),
      label: text.min(1),
      handle: optionalText,
      url: urlOrEmpty,
    }),
  ),
});

export const roleSchema = z.object({
  company: text.min(1),
  role: text.min(1),
  start: text.min(1),
  end: text.min(1),
  current: z.boolean().default(false),
  location: optionalText,
  bullets: z.array(text.min(1)),
  focus: z.array(text.min(1)).default([]),
});

export const experienceSchema = z.object({
  roles: z.array(roleSchema),
  technical: z.array(z.object({ title: text.min(1), body: text.min(1) })),
});

export const educationSchema = z.object({
  items: z.array(
    z.object({ school: text.min(1), credential: text.min(1), field: optionalText, start: text.min(1), end: text.min(1) }),
  ),
  strengths: z.array(text.min(1)),
});

export const skillSchema = z.object({
  name: text.min(1),
  mono: text.min(1).max(4),
  icon: optionalText,
  marquee: z.boolean().default(true),
});

export const skillsSchema = z.object({
  groups: z.array(
    z.object({
      id: text.min(1).regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes only"),
      title: text.min(1),
      blurb: optionalText,
      skills: z.array(skillSchema),
    }),
  ),
});

const imageSchema = z.object({ src: text.min(1), width: z.number().int().positive(), height: z.number().int().positive() });

export const projectCategories = ["E-Commerce", "Web App", "Portfolio", "Full-Stack", "Frontend", "Backend", "CMS", "Automation", "Desktop App"] as const;

export const projectSchema = z.object({
  slug: text.min(1).regex(/^[a-z0-9-]+$/, "Lowercase letters, numbers and dashes only"),
  name: text.min(1),
  type: text.min(1),
  category: z.enum(projectCategories),
  liveUrl: urlOrEmpty,
  tone: z.enum(["light", "dark", "editorial"]).default("light"),
  featured: z.boolean().default(false),
  // When true the project is hidden everywhere on the public site (kept in the dashboard).
  hidden: z.boolean().default(false),
  images: z.object({ desktop: imageSchema, mobile: imageSchema.optional() }),
  // Extra images in the case-study gallery: device photos ("photo") or more pages ("screen").
  gallery: z
    .array(imageSchema.extend({ caption: optionalText, kind: z.enum(["photo", "screen"]).default("photo") }))
    .default([]),
  // Optional, factual-only case-study fields — hidden on the site when empty.
  year: optionalText,
  role: optionalText,
  stack: z.array(text.min(1)).default([]),
  github: urlOrEmpty,
  overview: optionalText,
  problem: optionalText,
  objectives: z.array(text.min(1)).default([]),
  approach: optionalText,
  features: z.array(text.min(1)).default([]),
  challenges: optionalText,
  solution: optionalText,
  outcome: optionalText,
});

export const projectsSchema = z
  .object({ projects: z.array(projectSchema) })
  .refine((d) => new Set(d.projects.map((p) => p.slug)).size === d.projects.length, "Project slugs must be unique");

export const awardSchema = z.object({
  title: text.min(1),
  // e.g. "Winner", "1st Place", "Runner-up"
  position: optionalText,
  organizer: optionalText,
  year: optionalText,
  description: optionalText,
  // Photos: trophy, certificate, stage shots. The first one is the card cover.
  images: z.array(imageSchema).default([]),
  link: urlOrEmpty,
  hidden: z.boolean().default(false),
});

export const awardsSchema = z.object({
  // Section heading on the home/About pages — editable in Dashboard → Awards.
  eyebrow: z.string().trim().default("Awards"),
  title: z.string().trim().default("Recognition"),
  titleAccent: z.string().trim().default("earned in competition."),
  intro: z.string().trim().default("Wins from development and web design competitions — real products, built and shipped under pressure."),
  awards: z.array(awardSchema).default([]),
});

export const sectionSchemas = {
  profile: profileSchema,
  experience: experienceSchema,
  education: educationSchema,
  skills: skillsSchema,
  projects: projectsSchema,
  awards: awardsSchema,
} as const;

export type SectionName = keyof typeof sectionSchemas;
export const sectionNames = Object.keys(sectionSchemas) as SectionName[];

export type Profile = z.infer<typeof profileSchema>;
export type Social = Profile["socials"][number];
export type Role = z.infer<typeof roleSchema>;
export type Experience = z.infer<typeof experienceSchema>;
export type Education = z.infer<typeof educationSchema>;
export type EducationItem = Education["items"][number];
export type Skill = z.infer<typeof skillSchema>;
export type Skills = z.infer<typeof skillsSchema>;
export type SkillGroup = Skills["groups"][number];
export type Project = z.infer<typeof projectSchema>;
export type ProjectCategory = Project["category"];
export type Award = z.infer<typeof awardSchema>;
export type Awards = z.infer<typeof awardsSchema>;

export type SiteContent = {
  profile: Profile;
  experience: Experience;
  education: Education;
  skills: Skills;
  projects: Project[];
  /** Awards section: heading texts plus the visible (non-hidden) awards. */
  awards: Awards;
};

/** Contact form payload (validated again on the server). */
export const contactSchema = z.object({
  name: text.min(2, "Please enter your name.").max(120),
  email: z.email("Please enter a valid email address."),
  company: z.string().trim().max(160).default(""),
  projectType: text.min(1, "Choose what this is about.").max(80),
  budget: z.string().trim().max(80).default(""),
  message: text.min(10, "A few more words, please (at least 10 characters).").max(5000),
  website: z.string().max(0).optional(), // honeypot — must stay empty
});
export type ContactPayload = z.infer<typeof contactSchema>;

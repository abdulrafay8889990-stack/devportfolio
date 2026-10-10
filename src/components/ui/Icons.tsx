import { siBehance, siDribbble, siFacebook, siGithub, siInstagram, siWhatsapp, siX, siYoutube } from "simple-icons";
import { Globe, Link2 } from "lucide-react";
import type { Skill, Social } from "@/lib/schema";
import { techIcons } from "@/lib/icons";

function SimpleIcon({ path, className = "size-5" }: { path: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d={path} />
    </svg>
  );
}

/** Small "in" mark (LinkedIn's logo is not distributed in simple-icons). */
function LinkedInMark({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <rect x="2" y="2" width="20" height="20" rx="4.5" fill="currentColor" />
      <g fill="var(--icon-bg, #fff)">
        <rect x="6.2" y="10" width="2.6" height="7.6" rx="0.4" />
        <circle cx="7.5" cy="7.1" r="1.55" />
        <path d="M10.9 10h2.5v1.1c.45-.75 1.4-1.3 2.6-1.3 2.05 0 2.9 1.25 2.9 3.4v4.4h-2.6v-3.9c0-1.05-.35-1.7-1.3-1.7-.95 0-1.5.7-1.5 1.75v3.85h-2.6z" />
      </g>
    </svg>
  );
}

const paths: Partial<Record<Social["platform"], string>> = {
  github: siGithub.path,
  instagram: siInstagram.path,
  whatsapp: siWhatsapp.path,
  x: siX.path,
  facebook: siFacebook.path,
  youtube: siYoutube.path,
  dribbble: siDribbble.path,
  behance: siBehance.path,
};

export function SocialIcon({ platform, className }: { platform: Social["platform"]; className?: string }) {
  if (platform === "linkedin") return <LinkedInMark className={className} />;
  if (platform === "website") return <Globe aria-hidden className={className} strokeWidth={1.75} />;
  const p = paths[platform];
  return p ? <SimpleIcon path={p} className={className} /> : <Link2 aria-hidden className={className} strokeWidth={1.75} />;
}

/** Monochrome technology mark: the official glyph where available, a typographic monogram otherwise. */
export function TechMark({ skill, className = "size-5" }: { skill: Skill; className?: string }) {
  const icon = skill.icon ? techIcons[skill.icon] : undefined;
  if (icon) return <SimpleIcon path={icon.path} className={className} />;
  return (
    <span
      aria-hidden
      className={`inline-grid place-items-center rounded-md border border-current/25 font-mono text-[9px] leading-none font-semibold tracking-tight ${className}`}
    >
      {skill.mono}
    </span>
  );
}

export function brandHex(skill: Skill) {
  return skill.icon && techIcons[skill.icon] ? `#${techIcons[skill.icon].hex}` : undefined;
}

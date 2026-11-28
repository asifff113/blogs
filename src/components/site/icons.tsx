import {
  BookOpen, Brain, Bug, Landmark, Cpu, Dna, FlaskConical, Globe, GraduationCap, HeartPulse, Leaf,
  Mail, Microscope, Pill, ShieldCheck, Sprout, TestTube, Users, Virus, Beaker, Atom, Activity, type LucideIcon,
} from "lucide-react";

export const RESEARCH_ICONS: Record<string, LucideIcon> = {
  microscope: Microscope, dna: Dna, "shield-check": ShieldCheck, bug: Bug, "flask-conical": FlaskConical,
  "test-tube": TestTube, cpu: Cpu, leaf: Leaf, brain: Brain, "heart-pulse": HeartPulse, pill: Pill,
  sprout: Sprout, virus: Virus, beaker: Beaker, atom: Atom, activity: Activity, users: Users, book: BookOpen,
};

export function ResearchIcon({ name, className }: { name: string; className?: string }) {
  const Icon = RESEARCH_ICONS[name] ?? Microscope;
  return <Icon className={className} aria-hidden />;
}

const TEXT_BADGES: Record<string, string> = {
  orcid: "iD", researchgate: "RG", scopus: "Sc", pubmed: "PM", linkedin: "in", x: "X", facebook: "f", youtube: "▶", github: "GH",
};

export function SocialIcon({ platform, className = "h-4 w-4" }: { platform: string; className?: string }) {
  if (platform === "scholar") return <GraduationCap className={className} aria-hidden />;
  if (platform === "email") return <Mail className={className} aria-hidden />;
  if (platform === "university") return <Landmark className={className} aria-hidden />;
  if (platform === "website") return <Globe className={className} aria-hidden />;
  const text = TEXT_BADGES[platform];
  if (text) return <span className="text-[0.7rem] font-bold leading-none" aria-hidden>{text}</span>;
  return <Globe className={className} aria-hidden />;
}

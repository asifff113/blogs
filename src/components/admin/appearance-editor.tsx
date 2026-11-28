"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, RotateCcw } from "lucide-react";
import { resetAppearance } from "@/app/admin/actions";
import {
  FONT_OPTIONS, HOME_SECTION_LABELS, PRESET_PALETTES, fontStack, googleFontsHref, type SiteConfig,
} from "@/lib/site-config";
import { useSettings } from "./use-settings";
import { SaveBar } from "./save-bar";
import { Button, Card, Field, Input, Select, Textarea, Toggle } from "./ui";
import { ArrowDown, ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";

type Colors = SiteConfig["theme"]["colors"];

const COLOR_FIELDS: { key: keyof Colors; label: string; hint: string }[] = [
  { key: "primary", label: "Primary", hint: "Links, buttons, headings" },
  { key: "primaryText", label: "Text on primary", hint: "Button labels" },
  { key: "accent", label: "Accent", hint: "Tags, highlights" },
  { key: "background", label: "Page background", hint: "Behind everything" },
  { key: "surface", label: "Cards and header", hint: "Raised surfaces" },
  { key: "text", label: "Body text", hint: "Main reading color" },
  { key: "muted", label: "Secondary text", hint: "Dates, captions" },
  { key: "border", label: "Borders", hint: "Dividers, outlines" },
];

function luminance(hex: string) {
  const m = hex.replace("#", "").match(/^([0-9a-f]{6}|[0-9a-f]{3})$/i);
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(h.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const la = luminance(a);
  const lb = luminance(b);
  if (la === null || lb === null) return null;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function ColorInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const valid = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value);
  return (
    <div className="flex items-center gap-2">
      <input
        type="color"
        value={valid && value.length === 7 ? value : "#000000"}
        onChange={(e) => onChange(e.target.value.toUpperCase())}
        className="h-9 w-11 cursor-pointer rounded-md border border-slate-300 bg-white p-0.5"
      />
      <Input value={value} onChange={(e) => onChange(e.target.value)} className={cn("font-mono uppercase", !valid && "border-red-400")} maxLength={7} />
    </div>
  );
}

function Segmented<T extends string>({ value, onChange, options }: {
  value: T; onChange: (v: T) => void; options: { value: T; label: string }[];
}) {
  return (
    <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn("flex-1 rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap", value === o.value ? "bg-white shadow-sm text-slate-900" : "text-slate-600 hover:text-slate-900")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Preview({ cfg }: { cfg: SiteConfig }) {
  const t = cfg.theme;
  const c = t.colors;
  const r = `${t.radius}px`;
  const card: React.CSSProperties =
    t.cardStyle === "accent-top"
      ? { background: c.surface, border: `1px solid ${c.border}`, borderTop: `3px solid ${c.accent}`, borderRadius: r }
      : t.cardStyle === "bordered"
        ? { background: c.surface, border: `1px solid ${c.border}`, borderRadius: r }
        : t.cardStyle === "shadow"
          ? { background: c.surface, borderRadius: r, boxShadow: "0 1px 2px rgb(15 23 42 / .06), 0 6px 20px rgb(15 23 42 / .07)" }
          : { background: `color-mix(in srgb, ${c.primary} 5%, ${c.surface})`, borderRadius: r };
  const heading = fontStack(t.headingFont);
  const body = fontStack(t.bodyFont);
  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 shadow-sm" style={{ background: c.background, color: c.text, fontFamily: body, fontSize: 14 }}>
      <link rel="stylesheet" href={googleFontsHref([t.headingFont, t.bodyFont])} />
      <div style={{ background: c.surface, borderBottom: `1px solid ${c.border}` }} className={cn("px-4", t.headerStyle === "centered" ? "py-3 text-center" : "py-3 flex items-center justify-between")}>
        <div className={cn("flex items-center gap-2", t.headerStyle === "centered" && "justify-center")}>
          <span className="h-7 w-7 rounded-full grid place-items-center text-[10px] font-semibold" style={{ background: c.primary, color: c.primaryText }}>{cfg.site.logoText || "A"}</span>
          <span style={{ fontFamily: heading, color: c.primary }} className="font-semibold text-[13px]">{cfg.site.name}</span>
        </div>
        <div className={cn("flex gap-3 text-[11px]", t.headerStyle === "centered" && "justify-center mt-2")} style={{ color: c.muted }}>
          {cfg.nav.slice(0, 5).map((n, i) => (
            <span key={i} style={i === 0 ? { color: c.primary, fontWeight: 600 } : undefined}>{n.label}</span>
          ))}
        </div>
      </div>
      <div className={cn("px-5 py-6", t.heroStyle === "centered" && "text-center")} style={{ background: c.surface, borderBottom: `1px solid ${c.border}` }}>
        <p className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: `color-mix(in srgb, ${c.accent} 70%, black)` }}>{cfg.hero.eyebrow}</p>
        <p className="mt-2 text-[22px] leading-tight font-semibold" style={{ fontFamily: heading, color: c.primary }}>{cfg.hero.title}</p>
        <p className="mt-2 text-[12px]" style={{ color: c.muted }}>{cfg.hero.subtitle.slice(0, 110)}</p>
        <div className={cn("mt-3 flex gap-2", t.heroStyle === "centered" && "justify-center")}>
          <span className="px-3 py-1.5 text-[11px] font-semibold" style={{ background: c.primary, color: c.primaryText, borderRadius: r }}>{cfg.hero.primaryCta.label || "Read"}</span>
          <span className="px-3 py-1.5 text-[11px] font-semibold" style={{ border: `1px solid ${c.primary}`, color: c.primary, borderRadius: r }}>{cfg.hero.secondaryCta.label || "More"}</span>
        </div>
      </div>
      <div className="p-4">
        <p className="text-[15px] font-semibold mb-3" style={{ fontFamily: heading }}>Latest posts</p>
        <div className={cn("grid gap-3", t.postListStyle === "grid" ? "grid-cols-2" : "grid-cols-1")}>
          {["Mining Bacillus genomes for new antibiotics", "Tracking dengue DENV-3 in Bangladesh"].map((title) => (
            <div key={title} className="p-3" style={card}>
              <span className="inline-block rounded-full px-2 py-0.5 text-[8px] font-semibold uppercase tracking-wide" style={{ background: `color-mix(in srgb, ${c.accent} 13%, ${c.surface})`, color: `color-mix(in srgb, ${c.accent} 70%, black)` }}>Genomics</span>
              <p className="mt-2 text-[13px] font-semibold leading-snug" style={{ fontFamily: heading }}>{title}</p>
              <p className="mt-1 text-[11px] leading-relaxed" style={{ color: c.muted }}>A short excerpt of the article appears here for readers.</p>
              <p className="mt-2 text-[10px]" style={{ color: c.muted }}>Nov 20 · 6 min read</p>
            </div>
          ))}
        </div>
        <div className="mt-4 p-4 text-[12px]" style={{ background: c.primary, color: c.primaryText, borderRadius: r }}>
          <p className="font-semibold text-[14px]" style={{ fontFamily: heading }}>{cfg.newsletter.title}</p>
          <p className="opacity-85 mt-1">{cfg.newsletter.text.slice(0, 70)}</p>
        </div>
      </div>
    </div>
  );
}

export function AppearanceEditor({ initial }: { initial: SiteConfig }) {
  const s = useSettings(initial);
  const { cfg, update } = s;
  const router = useRouter();
  const [resetting, startReset] = useTransition();
  const [sectionTab, setSectionTab] = useState<"colors" | "fonts" | "layout" | "home" | "css">("colors");
  const c = cfg.theme.colors;
  const textContrast = contrast(c.text, c.background);
  const btnContrast = contrast(c.primaryText, c.primary);
  const activePreset = PRESET_PALETTES.find((p) => JSON.stringify(p.colors) === JSON.stringify(c))?.name;

  const groupedFonts = (["serif", "display", "sans", "bengali"] as const).map((cat) => ({
    cat,
    label: { serif: "Serif", display: "Display", sans: "Sans-serif", bengali: "Bengali" }[cat],
    fonts: FONT_OPTIONS.filter((f) => f.category === cat),
  }));

  const tabs = [
    { id: "colors", label: "Colors" },
    { id: "fonts", label: "Typography" },
    { id: "layout", label: "Layout" },
    { id: "home", label: "Homepage sections" },
    { id: "css", label: "Custom CSS" },
  ] as const;

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="min-w-0">
        <div className="mb-5 flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1 w-fit">
          {tabs.map((t) => (
            <button key={t.id} type="button" onClick={() => setSectionTab(t.id)} className={cn("rounded-md px-3 py-1.5 text-sm font-medium", sectionTab === t.id ? "bg-white shadow-sm" : "text-slate-600 hover:text-slate-900")}>
              {t.label}
            </button>
          ))}
        </div>

        {sectionTab === "colors" ? (
          <div className="space-y-6">
            <Card title="Color presets" description="Start from a palette, then fine-tune any color below.">
              <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
                {PRESET_PALETTES.map((p) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => update((d) => { d.theme.colors = { ...p.colors }; })}
                    className={cn("rounded-lg border p-3 text-left transition-colors", activePreset === p.name ? "border-teal-600 ring-2 ring-teal-600/20" : "border-slate-200 hover:border-slate-300")}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{p.name}</span>
                      {activePreset === p.name ? <Check className="h-4 w-4 text-teal-700" /> : null}
                    </div>
                    <div className="mt-2 flex gap-1">
                      {[p.colors.background, p.colors.primary, p.colors.accent, p.colors.text].map((col, i) => (
                        <span key={i} className="h-6 flex-1 rounded border border-black/10" style={{ background: col }} />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </Card>
            <Card title="Custom colors">
              <div className="grid gap-4 sm:grid-cols-2">
                {COLOR_FIELDS.map((f) => (
                  <Field key={f.key} label={f.label} hint={f.hint}>
                    <ColorInput value={c[f.key]} onChange={(v) => update((d) => { d.theme.colors[f.key] = v; })} />
                  </Field>
                ))}
              </div>
              {(textContrast !== null && textContrast < 4.5) || (btnContrast !== null && btnContrast < 4.5) ? (
                <div className="mt-4 flex gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div>
                    {textContrast !== null && textContrast < 4.5 ? <p>Body text on the background is hard to read (contrast {textContrast.toFixed(1)}:1, aim for 4.5 or more).</p> : null}
                    {btnContrast !== null && btnContrast < 4.5 ? <p>Button text on the primary color is hard to read (contrast {btnContrast.toFixed(1)}:1).</p> : null}
                  </div>
                </div>
              ) : null}
            </Card>
          </div>
        ) : null}

        {sectionTab === "fonts" ? (
          <Card title="Typography">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Heading font">
                <Select value={cfg.theme.headingFont} onChange={(e) => update((d) => { d.theme.headingFont = e.target.value; })}>
                  {groupedFonts.map((g) => (
                    <optgroup key={g.cat} label={g.label}>{g.fonts.map((f) => <option key={f.name}>{f.name}</option>)}</optgroup>
                  ))}
                </Select>
              </Field>
              <Field label="Body font">
                <Select value={cfg.theme.bodyFont} onChange={(e) => update((d) => { d.theme.bodyFont = e.target.value; })}>
                  {groupedFonts.map((g) => (
                    <optgroup key={g.cat} label={g.label}>{g.fonts.map((f) => <option key={f.name}>{f.name}</option>)}</optgroup>
                  ))}
                </Select>
              </Field>
              <Field label={`Base text size: ${cfg.theme.baseFontSize}px`} className="sm:col-span-2">
                <input type="range" min={14} max={21} step={1} value={cfg.theme.baseFontSize} onChange={(e) => update((d) => { d.theme.baseFontSize = Number(e.target.value); })} className="w-full accent-teal-700" />
              </Field>
            </div>
            <div className="mt-6 rounded-lg border border-slate-200 p-5">
              <link rel="stylesheet" href={googleFontsHref([cfg.theme.headingFont, cfg.theme.bodyFont])} />
              <p style={{ fontFamily: fontStack(cfg.theme.headingFont) }} className="text-3xl font-semibold">The microbial world, one genome at a time</p>
              <p style={{ fontFamily: fontStack(cfg.theme.bodyFont), fontSize: cfg.theme.baseFontSize }} className="mt-3 text-slate-600 leading-relaxed">
                The nasopharyngeal microbiome shifts dramatically during infection. Commensal bacteria decline and opportunistic pathobionts move in. Bengali fonts also support বাংলা text.
              </p>
            </div>
          </Card>
        ) : null}

        {sectionTab === "layout" ? (
          <div className="space-y-6">
            <Card title="Header">
              <div className="space-y-4">
                <Field label="Header style">
                  <Segmented value={cfg.theme.headerStyle} onChange={(v) => update((d) => { d.theme.headerStyle = v; })} options={[{ value: "classic", label: "Logo left, menu right" }, { value: "centered", label: "Centered" }, { value: "minimal", label: "Minimal (no tagline)" }]} />
                </Field>
                <Toggle checked={cfg.theme.stickyHeader} onChange={(v) => update((d) => { d.theme.stickyHeader = v; })} label="Sticky header" description="Keep the menu visible while scrolling." />
              </div>
            </Card>
            <Card title="Homepage hero">
              <Segmented value={cfg.theme.heroStyle} onChange={(v) => update((d) => { d.theme.heroStyle = v; })} options={[{ value: "split", label: "Text + profile card" }, { value: "centered", label: "Centered text" }, { value: "simple", label: "Simple left-aligned" }]} />
            </Card>
            <Card title="Cards and lists">
              <div className="space-y-4">
                <Field label="Card style">
                  <Segmented value={cfg.theme.cardStyle} onChange={(v) => update((d) => { d.theme.cardStyle = v; })} options={[{ value: "accent-top", label: "Accent top" }, { value: "bordered", label: "Bordered" }, { value: "shadow", label: "Shadow" }, { value: "flat", label: "Flat tint" }]} />
                </Field>
                <Field label="Post list layout">
                  <Segmented value={cfg.theme.postListStyle} onChange={(v) => update((d) => { d.theme.postListStyle = v; })} options={[{ value: "grid", label: "Grid of cards" }, { value: "list", label: "Single-column list" }]} />
                </Field>
                <Field label={`Corner roundness: ${cfg.theme.radius}px`}>
                  <input type="range" min={0} max={24} value={cfg.theme.radius} onChange={(e) => update((d) => { d.theme.radius = Number(e.target.value); })} className="w-full accent-teal-700" />
                </Field>
                <Field label={`Maximum content width: ${cfg.theme.contentWidth}px`}>
                  <input type="range" min={960} max={1440} step={20} value={cfg.theme.contentWidth} onChange={(e) => update((d) => { d.theme.contentWidth = Number(e.target.value); })} className="w-full accent-teal-700" />
                </Field>
              </div>
            </Card>
          </div>
        ) : null}

        {sectionTab === "home" ? (
          <Card title="Homepage sections" description="Turn sections on or off, rename them and change their order.">
            <div className="space-y-2">
              {cfg.home.sections.map((sec, i) => (
                <div key={sec.id} className={cn("flex items-center gap-3 rounded-lg border p-3", sec.enabled ? "border-slate-200 bg-white" : "border-dashed border-slate-200 bg-slate-50")}>
                  <input
                    type="checkbox"
                    checked={sec.enabled}
                    onChange={(e) => update((d) => { d.home.sections[i].enabled = e.target.checked; })}
                    className="h-4 w-4 accent-teal-700"
                    aria-label={`Show ${HOME_SECTION_LABELS[sec.id]}`}
                  />
                  <div className="flex-1 min-w-0 grid gap-2 sm:grid-cols-[180px_1fr] sm:items-center">
                    <span className={cn("text-sm font-medium", !sec.enabled && "text-slate-400")}>{HOME_SECTION_LABELS[sec.id]}</span>
                    {sec.id !== "hero" ? (
                      <Input value={sec.title} placeholder="Section heading" onChange={(e) => update((d) => { d.home.sections[i].title = e.target.value; })} />
                    ) : <span className="text-xs text-slate-400">Edit hero text in Site settings → Homepage</span>}
                  </div>
                  <div className="flex gap-0.5">
                    <button type="button" disabled={i === 0} onClick={() => update((d) => { const a = d.home.sections; [a[i - 1], a[i]] = [a[i], a[i - 1]]; })} className="p-1.5 rounded text-slate-400 hover:bg-slate-100 disabled:opacity-30" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                    <button type="button" disabled={i === cfg.home.sections.length - 1} onClick={() => update((d) => { const a = d.home.sections; [a[i + 1], a[i]] = [a[i], a[i + 1]]; })} className="p-1.5 rounded text-slate-400 hover:bg-slate-100 disabled:opacity-30" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field label="Number of latest posts">
                <Input type="number" min={1} max={24} value={cfg.home.latestCount} onChange={(e) => update((d) => { d.home.latestCount = Number(e.target.value); })} />
              </Field>
              <Field label="Number of selected publications">
                <Input type="number" min={1} max={20} value={cfg.home.publicationsCount} onChange={(e) => update((d) => { d.home.publicationsCount = Number(e.target.value); })} />
              </Field>
            </div>
          </Card>
        ) : null}

        {sectionTab === "css" ? (
          <Card title="Custom CSS" description="For advanced tweaks. Applied on every page after the theme. Variables: --c-primary, --c-accent, --c-bg, --c-surface, --c-text, --c-muted, --c-border, --r, --f-heading, --f-body.">
            <Textarea
              rows={16}
              value={cfg.customCss}
              onChange={(e) => update((d) => { d.customCss = e.target.value; })}
              className="font-mono text-xs"
              spellCheck={false}
              placeholder={".site h1 { letter-spacing: -0.02em; }\n.card { border-width: 2px; }"}
            />
          </Card>
        ) : null}

        <SaveBar
          dirty={s.dirty}
          pending={s.pending}
          status={s.status}
          onSave={s.save}
          extra={
            <Button
              variant="ghost"
              size="sm"
              disabled={resetting}
              onClick={() => {
                if (!confirm("Reset colors, fonts and layout to the defaults?")) return;
                startReset(async () => {
                  await resetAppearance();
                  router.refresh();
                  window.location.reload();
                });
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset to defaults
            </Button>
          }
        />
      </div>

      <div className="xl:sticky xl:top-6 self-start">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-700">Live preview</p>
          <a href="/" target="_blank" className="text-xs font-medium text-teal-700">Open site after saving</a>
        </div>
        <Preview cfg={cfg} />
      </div>
    </div>
  );
}

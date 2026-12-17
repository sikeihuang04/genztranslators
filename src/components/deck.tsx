import { useMemo, useState, type ReactNode } from "react";
import { copy } from "@/lib/copy";
import { useContributions } from "@/lib/contributions";
import { SEED } from "@/lib/lexicon";
import { useTwinStore } from "@/lib/store";
import { PLATFORMS, type Entry, type Heat, type Lang, type Tone } from "@/lib/types";
import { glossPair, renderZh } from "@/lib/voice";

type Era = "fresh" | "recent" | "older";

function eraOf(year: string): Era {
  const years = [...year.matchAll(/\d{4}/g)].map((match) => Number(match[0]));
  const latest = years.length ? Math.max(...years) : 0;
  if (latest >= 2025) return "fresh";
  if (latest >= 2023) return "recent";
  return "older";
}

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

export function Deck() {
  const { data: shared = [] } = useContributions();
  const uiLang = useTwinStore((state) => state.uiLang);
  const t = copy(uiLang);
  const [query, setQuery] = useState("");
  const [lang, setLang] = useState<Lang | "all">("all");
  const [heats, setHeats] = useState<Heat[]>([]);
  const [eras, setEras] = useState<Era[]>([]);
  const [platforms, setPlatforms] = useState<string[]>([]);
  const [tones, setTones] = useState<Tone[]>([]);
  const [subsOnly, setSubsOnly] = useState(false);
  const [more, setMore] = useState(true);

  const extra = heats.length + eras.length + platforms.length + tones.length + (subsOnly ? 1 : 0);

  const entries = useMemo(() => {
    const pool = [...shared, ...SEED];
    const q = query.trim().toLowerCase();
    return pool.filter((entry) => {
      if (lang !== "all" && entry.lang !== lang) return false;
      if (heats.length && !heats.includes(entry.heat)) return false;
      if (eras.length && !eras.includes(eraOf(entry.year))) return false;
      if (platforms.length && !entry.platforms.some((platform) => platforms.includes(platform))) return false;
      if (tones.length && !entry.senses.some((sense) => tones.includes(sense.tone))) return false;
      if (subsOnly && !entry.sensitive && !entry.senses.some((sense) => sense.sensitive)) return false;
      if (!q) return true;
      const blob = [
        entry.forms.join(" "),
        entry.source,
        entry.year,
        entry.platforms.join(" "),
        ...entry.senses.flatMap((sense) => [sense.zh, sense.en, sense.note, sense.example]),
      ]
        .join(" ")
        .toLowerCase();
      return blob.includes(q);
    });
  }, [eras, heats, lang, platforms, query, shared, subsOnly, tones]);

  function clearFilters() {
    setLang("all");
    setHeats([]);
    setEras([]);
    setPlatforms([]);
    setTones([]);
    setSubsOnly(false);
  }

  return (
    <section className="mt-6">
      <div className="max-w-prose">
        <h2 className="font-display text-3xl leading-tight">{t.deckTitle}</h2>
        <p className="mt-3 text-base text-muted">{t.deckLead}</p>
      </div>
      <div className="mt-5 flex flex-col gap-3">
        <label className="block">
          <span className="sr-only">{t.searchLabel}</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.searchPlaceholder}
            className="h-11 w-full rounded-2xl border border-line bg-surface px-4 text-base text-ink outline-none focus-visible:border-pine"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <Filter label={t.langAll} pressed={lang === "all"} onClick={() => setLang("all")} />
          <Filter label={t.langEn} pressed={lang === "en"} onClick={() => setLang("en")} />
          <Filter label={t.langZh} pressed={lang === "zh"} onClick={() => setLang("zh")} />
          <button
            type="button"
            aria-expanded={more}
            onClick={() => setMore((value) => !value)}
            className="h-10 rounded-full border border-line bg-surface px-4 text-sm text-ink"
          >
            {more ? t.moreOn : t.moreOff}
            {extra > 0 ? ` · ${extra}` : ""}
          </button>
          {lang !== "all" || extra > 0 || query ? (
            <button
              type="button"
              onClick={() => {
                clearFilters();
                setQuery("");
              }}
              className="h-10 px-3 text-sm text-muted"
            >
              {t.clear}
            </button>
          ) : null}
        </div>
        {more ? (
          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface px-4 py-4">
            <p className="text-sm text-muted">{t.filterNote}</p>
            <Group label={t.groups.heat}>
              {(Object.keys(t.heat) as Heat[]).map((heat) => (
                <Filter
                  key={heat}
                  label={t.heat[heat]}
                  pressed={heats.includes(heat)}
                  onClick={() => setHeats((current) => toggle(current, heat))}
                />
              ))}
            </Group>
            <Group label={t.groups.era}>
              {(Object.keys(t.era) as Era[]).map((era) => (
                <Filter
                  key={era}
                  label={t.era[era]}
                  pressed={eras.includes(era)}
                  onClick={() => setEras((current) => toggle(current, era))}
                />
              ))}
            </Group>
            <Group label={t.groups.tone}>
              {(Object.keys(t.tone) as Tone[]).map((tone) => (
                <Filter
                  key={tone}
                  label={t.tone[tone]}
                  pressed={tones.includes(tone)}
                  onClick={() => setTones((current) => toggle(current, tone))}
                />
              ))}
            </Group>
            <Group label={t.groups.platform}>
              {PLATFORMS.map((platform) => (
                <Filter
                  key={platform}
                  label={platform}
                  pressed={platforms.includes(platform)}
                  onClick={() => setPlatforms((current) => toggle(current, platform))}
                />
              ))}
            </Group>
            <Group label={t.groups.read}>
              <Filter label={t.sensitive} pressed={subsOnly} onClick={() => setSubsOnly((value) => !value)} />
            </Group>
          </div>
        ) : null}
      </div>
      <p className="mt-4 text-sm text-muted tabular-nums">{t.count(entries.length, SEED.length, shared.length)}</p>
      <ul className="mt-4 flex flex-col gap-3">
        {entries.length === 0 ? (
          <li className="card px-5 py-6 text-base text-muted">{t.empty}</li>
        ) : (
          entries.map((entry) => (
            <li key={entry.id}>
              <EntryCard entry={entry} />
            </li>
          ))
        )}
      </ul>
    </section>
  );
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="text-sm text-faint">{label}</p>
      <div className="mt-2 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Filter({ label, pressed, onClick }: { label: string; pressed: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={
        pressed
          ? "h-10 rounded-full bg-ink px-4 text-sm text-bg"
          : "h-10 rounded-full border border-line bg-bg px-4 text-sm text-ink"
      }
    >
      {label}
    </button>
  );
}

function EntryCard({ entry }: { entry: Entry }) {
  const uiLang = useTwinStore((state) => state.uiLang);
  const t = copy(uiLang);
  const sense = entry.senses[0];
  if (!sense) return null;
  const gloss = glossPair(sense, uiLang);
  const note = uiLang === "hant" || uiLang === "yue" ? renderZh(sense.note, uiLang) : sense.note;
  return (
    <article className="card px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-2xl leading-tight">{entry.forms[0]}</h3>
        <span className="shrink-0 text-sm text-muted">{t.heatLong[entry.heat]}</span>
      </div>
      <p className="mt-2 text-base text-ink">{gloss.lead}</p>
      <p className="mt-1 text-sm text-muted">{gloss.aside}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">{note}</p>
      <p className="mt-3 text-sm text-ink">
        {sense.example}
        <span className="text-muted"> · {sense.exampleRead}</span>
      </p>
      <p className="mt-3 text-sm text-faint">
        {entry.platforms.join(" / ")} · {entry.year} · {t.era[eraOf(entry.year)]} · {t.tone[sense.tone]} ·{" "}
        {entry.source}
      </p>
      {entry.senses.length > 1 ? (
        <p className="mt-2 text-sm text-pine">{t.layers(entry.senses.length)}</p>
      ) : null}
    </article>
  );
}

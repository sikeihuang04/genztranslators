import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { copy, type UiLang } from "@/lib/copy";
import { useAddContribution, useContributions } from "@/lib/contributions";
import { mergeLexicon } from "@/lib/lexicon";
import { blocked } from "@/lib/moderation";
import { normalizeForm } from "@/lib/translate";
import { useTwinStore } from "@/lib/store";
import { PLATFORMS, type Entry, type Lang, type Platform, type Tone } from "@/lib/types";

const TONES: Tone[] = ["warm", "ironic", "neutral", "hype", "sharp", "softened"];

export function Contribute() {
  const { data: shared = [] } = useContributions();
  const addContribution = useAddContribution();
  const draft = useTwinStore((state) => state.draft);
  const clearDraft = useTwinStore((state) => state.clearDraft);
  const uiLang = useTwinStore((state) => state.uiLang);
  const t = copy(uiLang);

  const [surface, setSurface] = useState("");
  const [lang, setLang] = useState<Lang>("zh");
  const [aliases, setAliases] = useState("");
  const [glossZh, setGlossZh] = useState("");
  const [glossEn, setGlossEn] = useState("");
  const [note, setNote] = useState("");
  const [example, setExample] = useState("");
  const [exampleRead, setExampleRead] = useState("");
  const [platform, setPlatform] = useState<Platform>("小红书");
  const [tone, setTone] = useState<Tone>("neutral");
  const [year, setYear] = useState("2026");
  const [source, setSource] = useState("");
  const [sensitive, setSensitive] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!draft?.surface) return;
    setSurface(draft.surface);
    setLang(draft.lang);
    setPlatform(draft.lang === "zh" ? "小红书" : "iMessage");
    setSaved("");
    clearDraft();
  }, [clearDraft, draft]);

  const preview = useMemo(() => {
    if (!surface.trim() || !glossZh.trim() || !glossEn.trim()) return null;
    return lang === "en" ? glossZh : glossEn;
  }, [glossEn, glossZh, lang, surface]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const next = validate({
      surface,
      lang,
      aliases,
      glossZh,
      glossEn,
      note,
      example,
      exampleRead,
      platform,
      tone,
      year,
      source,
      sensitive,
      existing: mergeLexicon(shared),
      uiLang,
    });
    setErrors(next.errors);
    if (next.errors.length || !next.entry) return;
    setSubmitting(true);
    const result = await addContribution.mutateAsync(next.entry);
    setSubmitting(false);
    if (!result.ok) {
      setErrors([result.error === "duplicate" ? t.errDup : result.error === "blocked" ? t.errBlocked : t.errSubmit]);
      return;
    }
    setSaved(next.entry.forms[0] ?? surface.trim());
    setSurface("");
    setAliases("");
    setGlossZh("");
    setGlossEn("");
    setNote("");
    setExample("");
    setExampleRead("");
    setSource("");
    setSensitive(false);
  }

  return (
    <section className="mt-6">
      <div className="max-w-prose">
        <h2 className="font-display text-3xl leading-tight">{t.addTitle}</h2>
        <p className="mt-3 text-base text-muted">{t.addLead}</p>
      </div>
      <form onSubmit={submit} className="card mt-5 p-2" noValidate>
        <div className="flex flex-col gap-4 rounded-2xl bg-bg px-4 py-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.surface} hint={t.surfaceHint}>
              <input
                value={surface}
                maxLength={32}
                onChange={(event) => setSurface(event.target.value)}
                className={inputClass}
                placeholder="lowkenuinely"
              />
            </Field>
            <Field label={t.wordLang}>
              <select
                value={lang}
                onChange={(event) => {
                  const next = event.target.value as Lang;
                  setLang(next);
                  setPlatform(next === "zh" ? "小红书" : "iMessage");
                }}
                className={inputClass}
              >
                <option value="zh">{t.slangZh}</option>
                <option value="en">{t.slangEn}</option>
              </select>
            </Field>
          </div>
          <Field label={t.aliases} hint={t.aliasesHint}>
            <input value={aliases} maxLength={80} onChange={(event) => setAliases(event.target.value)} className={inputClass} placeholder="lowk, low key" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label={t.glossZh}>
              <input value={glossZh} maxLength={40} onChange={(event) => setGlossZh(event.target.value)} className={inputClass} placeholder="小声但认真" />
            </Field>
            <Field label={t.glossEn}>
              <input value={glossEn} maxLength={48} onChange={(event) => setGlossEn(event.target.value)} className={inputClass} placeholder="lowkey but sincere" />
            </Field>
          </div>
          <Field label={t.note} hint={sensitive ? t.noteHintSensitive : t.noteHint}>
            <textarea value={note} maxLength={240} onChange={(event) => setNote(event.target.value)} className={areaClass} placeholder="什么场合说，语气是亲还是损" />
          </Field>
          <Field label={t.example} hint={t.exampleHint}>
            <textarea value={example} maxLength={120} onChange={(event) => setExample(event.target.value)} className={areaClass} />
          </Field>
          <Field label={t.exampleRead}>
            <input value={exampleRead} maxLength={160} onChange={(event) => setExampleRead(event.target.value)} className={inputClass} />
          </Field>
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label={t.platform}>
              <select value={platform} onChange={(event) => setPlatform(event.target.value as Platform)} className={inputClass}>
                {PLATFORMS.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </Field>
            <Field label={t.groups.tone}>
              <select value={tone} onChange={(event) => setTone(event.target.value as Tone)} className={inputClass}>
                {TONES.map((item) => (
                  <option key={item} value={item}>
                    {t.tone[item]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label={t.year}>
              <input value={year} maxLength={12} onChange={(event) => setYear(event.target.value)} className={inputClass} />
            </Field>
          </div>
          <Field label={t.source} hint={t.sourceHint}>
            <input value={source} maxLength={80} onChange={(event) => setSource(event.target.value)} className={inputClass} placeholder="朋友短信 / 某条评论" />
          </Field>
          <label className="flex items-start gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={sensitive}
              onChange={(event) => setSensitive(event.target.checked)}
              className="mt-1 size-4"
            />
            <span>{t.sensitiveCheck}</span>
          </label>
          {preview ? (
            <div className="rounded-xl bg-surface px-4 py-3">
              <p className="text-sm text-muted">{t.preview}</p>
              <p className="mt-1 font-display text-2xl">{surface.trim()}</p>
              <p className="mt-1 text-base">{preview}</p>
            </div>
          ) : null}
          {errors.length > 0 ? (
            <ul className="rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn" role="alert">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          ) : null}
          {saved ? <p className="text-sm text-pine">{t.submitted(saved)}</p> : null}
          <button type="submit" disabled={submitting} className="h-11 rounded-full bg-ink px-5 text-sm text-bg disabled:opacity-50">
            {submitting ? "…" : t.submit}
          </button>
        </div>
      </form>
    </section>
  );
}

const inputClass = "h-11 w-full rounded-xl border border-line bg-surface px-3 text-base text-ink outline-none focus-visible:border-pine";
const areaClass = "min-h-24 w-full rounded-xl border border-line bg-surface px-3 py-3 text-base text-ink outline-none focus-visible:border-pine";

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm text-ink">{label}</span>
      {hint ? <span className="mt-1 block text-sm text-faint">{hint}</span> : null}
      <span className="mt-2 block">{children}</span>
    </label>
  );
}

function validate(input: {
  surface: string;
  lang: Lang;
  aliases: string;
  glossZh: string;
  glossEn: string;
  note: string;
  example: string;
  exampleRead: string;
  platform: Platform;
  tone: Tone;
  year: string;
  source: string;
  sensitive: boolean;
  existing: Entry[];
  uiLang: UiLang;
}): { errors: string[]; entry: Entry | null } {
  const errors: string[] = [];
  const t = copy(input.uiLang);
  const surface = input.surface.trim();
  const aliasList = input.aliases
    .split(/[,，、/]/)
    .map((item) => item.trim())
    .filter(Boolean);
  const forms = [...new Set([surface, ...aliasList])];
  const glossZh = input.glossZh.trim();
  const glossEn = input.glossEn.trim();
  const note = input.note.trim();
  const example = input.example.trim();
  const exampleRead = input.exampleRead.trim();
  const source = input.source.trim();
  const blob = [surface, ...aliasList, glossZh, glossEn, note, example, exampleRead, source].join("\n");

  if (surface.length < 1 || surface.length > 32) errors.push(t.errSurface);
  if (glossZh.length < 2 || glossEn.length < 2) {
    errors.push(t.errGloss);
  } else {
    if (normalizeForm(glossZh) === normalizeForm(surface) || normalizeForm(glossEn) === normalizeForm(surface)) {
      errors.push(t.errCopy);
    }
    if (normalizeForm(glossZh) === normalizeForm(glossEn)) errors.push(t.errSame);
  }
  if (note.length < (input.sensitive ? 20 : 8)) errors.push(input.sensitive ? t.errNoteSensitive : t.errNote);
  if (example.length < 4) errors.push(t.errExample);
  if (surface && !example.toLowerCase().includes(surface.toLowerCase())) errors.push(t.errContains);
  if (exampleRead.length < 2) errors.push(t.errRead);
  if (source.length < 4 || /^(无|没有|不知道|暂无|test|1234)$/i.test(source)) errors.push(t.errSource);
  if (blocked(blob)) errors.push(t.errBlocked);
  const known = new Set(input.existing.flatMap((entry) => entry.forms.map((form) => normalizeForm(form))));
  if (forms.some((form) => known.has(normalizeForm(form)))) errors.push(t.errDup);

  if (errors.length) return { errors, entry: null };

  const entry: Entry = {
    id: `c_${crypto.randomUUID()}`,
    forms,
    lang: input.lang,
    kind: "content",
    platforms: [input.platform],
    year: input.year.trim() || "2026",
    heat: "now",
    region: input.lang === "zh" ? "大陆" : "不限",
    source,
    sensitive: input.sensitive,
    custom: true,
    senses: [
      {
        id: "main",
        zh: glossZh,
        en: glossEn,
        stitchZh: glossZh,
        stitchEn: glossEn,
        tone: input.tone,
        note,
        example,
        exampleRead,
        sensitive: input.sensitive,
      },
    ],
  };
  return { errors, entry };
}

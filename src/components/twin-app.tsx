import { useEffect, useMemo, useState } from "react";
import { Contribute } from "@/components/contribute";
import { Deck } from "@/components/deck";
import { copy, UI_LANGS, type UiLang } from "@/lib/copy";
import { useContributions } from "@/lib/contributions";
import { mergeLexicon } from "@/lib/lexicon";
import { SAMPLES } from "@/lib/samples";
import { useTwinStore } from "@/lib/store";
import { translate, type Hit } from "@/lib/translate";
import { glossPair } from "@/lib/voice";

type Tab = "read" | "deck" | "add";

export function TwinApp() {
  const [tab, setTab] = useState<Tab>("read");
  const { data: shared = [] } = useContributions();
  const uiLang = useTwinStore((state) => state.uiLang);
  const setUiLang = useTwinStore((state) => state.setUiLang);
  const t = copy(uiLang);

  useEffect(() => {
    void useTwinStore.persist.rehydrate();
  }, []);

  useEffect(() => {
    const lang =
      uiLang === "zh" ? "zh-Hans" : uiLang === "hant" ? "zh-Hant" : uiLang === "yue" ? "zh-HK" : uiLang === "ko" ? "ko" : "en";
    document.documentElement.lang = lang;
  }, [uiLang]);

  const entries = useMemo(() => mergeLexicon(shared), [shared]);

  return (
    <main className="min-h-screen px-4 pb-16">
      <header className="mx-auto w-full max-w-3xl pt-8 sm:pt-12">
        <h1 className="font-display text-4xl leading-none text-ink sm:text-6xl">
          GenZ
          <span className="mt-1 block">Translator</span>
        </h1>
        <div className="mt-6 flex flex-wrap gap-1" role="group" aria-label={t.preferred}>
          {UI_LANGS.map((item) => (
            <LangButton key={item.id} current={uiLang} id={item.id} label={item.label} onSelect={setUiLang} />
          ))}
        </div>
        <div className="mt-8 grid grid-cols-3 gap-1 rounded-full border border-line bg-surface p-1" role="tablist">
          <TabButton id="read" current={tab} onSelect={setTab} label={t.tabs.read} />
          <TabButton id="deck" current={tab} onSelect={setTab} label={t.tabs.deck} />
          <TabButton id="add" current={tab} onSelect={setTab} label={t.tabs.add} />
        </div>
      </header>
      <div className="mx-auto w-full max-w-3xl">
        <div hidden={tab !== "read"}>
          <Reader entries={entries} onContribute={() => setTab("add")} />
        </div>
        <div hidden={tab !== "deck"}>
          <Deck />
        </div>
        <div hidden={tab !== "add"}>
          <Contribute />
        </div>
      </div>
    </main>
  );
}

function LangButton({
  id,
  current,
  label,
  onSelect,
}: {
  id: UiLang;
  current: UiLang;
  label: string;
  onSelect: (id: UiLang) => void;
}) {
  const on = current === id;
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onSelect(id)}
      className={on ? "h-11 rounded-full bg-ink px-3 text-sm text-bg" : "h-11 rounded-full border border-line bg-surface px-3 text-sm text-muted"}
    >
      {label}
    </button>
  );
}

function TabButton({
  id,
  current,
  onSelect,
  label,
}: {
  id: Tab;
  current: Tab;
  onSelect: (id: Tab) => void;
  label: string;
}) {
  const on = current === id;
  return (
    <button
      type="button"
      role="tab"
      aria-selected={on}
      onClick={() => onSelect(id)}
      className={on ? "h-11 rounded-full bg-ink text-sm text-bg" : "h-11 rounded-full text-sm text-muted"}
    >
      {label}
    </button>
  );
}

function Reader({
  entries,
  onContribute,
}: {
  entries: ReturnType<typeof mergeLexicon>;
  onContribute: () => void;
}) {
  const setDraft = useTwinStore((state) => state.setDraft);
  const uiLang = useTwinStore((state) => state.uiLang);
  const t = copy(uiLang);
  const [text, setText] = useState<string>(SAMPLES[0].text);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const [activeId, setActiveId] = useState<string | null>(null);

  const result = useMemo(
    () => (text.trim() ? translate(text, entries, uiLang, choices) : null),
    [choices, entries, text, uiLang],
  );
  const active = result?.hits.find((hit) => hit.id === activeId) ?? result?.hits[0] ?? null;

  function editText(next: string) {
    setText(next);
    setChoices({});
    setActiveId(null);
  }

  function contributeGap(word: string) {
    setDraft({
      surface: word,
      lang: /[\u4e00-\u9fff]/.test(word) ? "zh" : "en",
    });
    onContribute();
  }

  return (
    <section className="mt-6">
      <div className="card p-2">
        <label className="block rounded-2xl bg-bg px-4 py-3">
          <span className="text-sm text-muted">{t.input}</span>
          <textarea
            value={text}
            maxLength={500}
            onChange={(event) => editText(event.target.value)}
            className="mt-2 min-h-28 w-full resize-none bg-transparent text-lg leading-relaxed text-ink outline-none"
            placeholder={t.placeholder}
          />
        </label>
        <div className="flex justify-end px-2 py-2">
          <button type="button" onClick={() => editText("")} className="h-10 px-3 text-sm text-muted">
            {t.clear}
          </button>
        </div>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {SAMPLES.map((sample) => (
          <button
            key={sample.id}
            type="button"
            onClick={() => editText(sample.text)}
            className={
              text === sample.text
                ? "h-10 shrink-0 rounded-full bg-ink px-4 text-sm text-bg"
                : "h-10 shrink-0 rounded-full border border-line bg-surface px-4 text-sm text-ink"
            }
          >
            {t.samples[sample.id] ?? sample.label}
          </button>
        ))}
      </div>

      {result ? (
        <div className="mt-4 flex flex-col gap-3">
          <article className="card rise px-5 py-5 sm:px-6">
            <p className="text-sm text-muted">
              {result.hits.length === 0 && result.sentence ? t.plainLine : `${t.split} · ${t.hits(result.hits.length)}`}
            </p>
            <div className="mt-3 text-lg leading-relaxed">
              {result.segments.map((segment, index) =>
                segment.type === "hit" ? (
                  <HitButton
                    key={segment.hit.id}
                    hit={segment.hit}
                    active={active?.id === segment.hit.id}
                    onClick={() => setActiveId(segment.hit.id)}
                  />
                ) : (
                  <span key={`t-${index}`}>{segment.text}</span>
                ),
              )}
            </div>
            {result.sentence ? (
              <>
                <p className="mt-6 text-sm text-muted">{t.stitched}</p>
                <p className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{result.sentence}</p>
              </>
            ) : (
              <p className="mt-6 text-sm text-muted">{t.incomplete}</p>
            )}
            {result.gaps.length > 0 ? (
              <div className="mt-4">
                <p className="text-sm text-muted">{t.missing}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {result.gaps.map((gap) => (
                    <button
                      key={gap}
                      type="button"
                      onClick={() => contributeGap(gap)}
                      className="h-10 rounded-full border border-line px-3 text-sm text-ink"
                    >
                      {t.collect(gap)}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </article>

          {active ? (
            <SenseCard
              hit={active}
              uiLang={uiLang}
              onPick={(senseId) => setChoices((current) => ({ ...current, [active.id]: senseId }))}
            />
          ) : null}
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {t.steps.map((step) => (
            <Step key={step.n} n={step.n} title={step.title} body={step.body} />
          ))}
        </div>
      )}
    </section>
  );
}

function HitButton({ hit, active, onClick }: { hit: Hit; active: boolean; onClick: () => void }) {
  const sensitive = Boolean(hit.entry.sensitive || hit.sense.sensitive);
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? sensitive
            ? "mx-0.5 inline rounded-md bg-warn-soft px-1 py-0.5 text-ink"
            : "mx-0.5 inline rounded-md bg-pine-soft px-1 py-0.5 text-ink"
          : sensitive
            ? "mx-0.5 inline rounded-md px-1 py-0.5 underline decoration-warn decoration-2 underline-offset-4"
            : "mx-0.5 inline rounded-md px-1 py-0.5 underline decoration-pine decoration-2 underline-offset-4"
      }
    >
      {hit.text}
    </button>
  );
}

function SenseCard({ hit, uiLang, onPick }: { hit: Hit; uiLang: UiLang; onPick: (id: string) => void }) {
  const { entry, sense } = hit;
  const t = copy(uiLang);
  const gloss = glossPair(sense, uiLang);
  return (
    <article className="card p-2">
      <div className="rounded-2xl bg-bg px-4 py-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-3xl leading-none">{hit.text}</h2>
          <p className="text-sm text-muted">
            {t.tone[sense.tone]} · {t.heatLong[entry.heat]} · {entry.year}
          </p>
        </div>
        <p className="mt-4 text-lg text-ink">{gloss.lead}</p>
        <p className="mt-1 text-sm text-muted">{gloss.aside}</p>
        <p className="mt-4 text-base leading-relaxed text-ink">{sense.note}</p>
        <p className="mt-4 text-sm text-muted">
          {sense.example}
          <span> · {sense.exampleRead}</span>
        </p>
        <p className="mt-3 text-sm text-faint">
          {entry.platforms.join(" / ")} · {entry.source}
          {entry.forms.length > 1 ? ` · ${t.also} ${entry.forms.slice(1).join(" / ")}` : ""}
        </p>
        {entry.senses.length > 1 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {entry.senses.map((item, index) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={item.id === sense.id}
                onClick={() => onPick(item.id)}
                className={
                  item.id === sense.id
                    ? "h-10 rounded-full bg-pine px-3 text-sm text-bg"
                    : "h-10 rounded-full border border-line px-3 text-sm text-ink"
                }
              >
                {t.reading} {index + 1}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

function Step({ n, title, body }: { n: string; title: string; body: string }) {
  return (
    <article className="rounded-2xl border border-line bg-surface px-4 py-4">
      <p className="text-sm tabular-nums text-faint">{n}</p>
      <h2 className="mt-2 font-display text-2xl">{title}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
    </article>
  );
}

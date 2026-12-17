import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { copy } from "@/lib/copy";
import { approveContribution, checkReviewKey, listPending, rejectContribution } from "@/lib/contributions";
import { useTwinStore } from "@/lib/store";
import type { Entry } from "@/lib/types";
import { glossPair } from "@/lib/voice";

const KEY_STORAGE = "review-key";

export const Route = createFileRoute("/review")({ component: ReviewPage });

function ReviewPage() {
  const uiLang = useTwinStore((state) => state.uiLang);
  const t = copy(uiLang);
  const [keyInput, setKeyInput] = useState("");
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [keyError, setKeyError] = useState(false);
  const [pending, setPending] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let alive = true;
    void (async () => {
      const stored = window.sessionStorage.getItem(KEY_STORAGE);
      if (!stored) {
        if (alive) setChecking(false);
        return;
      }
      const ok = await checkReviewKey({ data: { key: stored } });
      if (!alive) return;
      if (!ok) {
        window.sessionStorage.removeItem(KEY_STORAGE);
        setChecking(false);
        return;
      }
      setAuthed(true);
      setChecking(false);
      await refresh(stored);
    })();
    return () => {
      alive = false;
    };
  }, []);

  async function refresh(key: string) {
    const result = await listPending({ data: { key } });
    if (result.ok) setPending(result.entries);
  }

  async function unlock(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setKeyError(false);
    const ok = await checkReviewKey({ data: { key: keyInput } });
    setBusy(false);
    if (!ok) {
      setKeyError(true);
      return;
    }
    window.sessionStorage.setItem(KEY_STORAGE, keyInput);
    setAuthed(true);
    await refresh(keyInput);
  }

  async function approve(entry: Entry) {
    const key = window.sessionStorage.getItem(KEY_STORAGE) ?? "";
    setBusy(true);
    await approveContribution({ data: { key, id: entry.id } });
    setNotice(t.reviewApproved(entry.forms[0] ?? ""));
    await refresh(key);
    setBusy(false);
  }

  async function reject(entry: Entry) {
    const key = window.sessionStorage.getItem(KEY_STORAGE) ?? "";
    setBusy(true);
    await rejectContribution({ data: { key, id: entry.id } });
    setNotice(t.reviewRejected(entry.forms[0] ?? ""));
    await refresh(key);
    setBusy(false);
  }

  return (
    <main className="min-h-screen px-4 pb-16">
      <header className="mx-auto w-full max-w-3xl pt-8 sm:pt-12">
        <h1 className="font-display text-4xl leading-none text-ink sm:text-5xl">{t.reviewTitle}</h1>
        <p className="mt-4 max-w-prose text-base text-muted">{t.reviewLead}</p>
      </header>
      <div className="mx-auto w-full max-w-3xl">
        {checking ? null : authed ? (
          <section className="mt-8">
            {notice ? <p className="mb-4 text-sm text-pine">{notice}</p> : null}
            {pending.length === 0 ? (
              <p className="card px-5 py-6 text-base text-muted">{t.reviewEmpty}</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {pending.map((entry) => (
                  <li key={entry.id}>
                    <ReviewCard entry={entry} busy={busy} onApprove={() => approve(entry)} onReject={() => reject(entry)} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <form onSubmit={unlock} className="card mt-8 p-2">
            <div className="flex flex-col gap-4 rounded-2xl bg-bg px-4 py-5">
              <label className="block">
                <span className="text-sm text-ink">{t.reviewKeyLabel}</span>
                <input
                  type="password"
                  value={keyInput}
                  onChange={(event) => setKeyInput(event.target.value)}
                  placeholder={t.reviewKeyPlaceholder}
                  className="mt-2 h-11 w-full rounded-xl border border-line bg-surface px-3 text-base text-ink outline-none focus-visible:border-pine"
                />
              </label>
              {keyError ? (
                <p className="rounded-xl bg-warn-soft px-4 py-3 text-sm text-warn" role="alert">
                  {t.reviewKeyError}
                </p>
              ) : null}
              <button type="submit" disabled={busy} className="h-11 rounded-full bg-ink px-5 text-sm text-bg disabled:opacity-50">
                {t.reviewKeySubmit}
              </button>
            </div>
          </form>
        )}
      </div>
    </main>
  );
}

function ReviewCard({
  entry,
  busy,
  onApprove,
  onReject,
}: {
  entry: Entry;
  busy: boolean;
  onApprove: () => void;
  onReject: () => void;
}) {
  const uiLang = useTwinStore((state) => state.uiLang);
  const t = copy(uiLang);
  const sense = entry.senses[0];
  if (!sense) return null;
  const gloss = glossPair(sense, uiLang);
  const sensitive = Boolean(entry.sensitive || sense.sensitive);
  return (
    <article className="card px-5 py-4">
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-2xl leading-tight">{entry.forms[0]}</h2>
        {sensitive ? <span className="shrink-0 rounded-full bg-warn-soft px-3 py-1 text-sm text-warn">{t.sensitive}</span> : null}
      </div>
      <p className="mt-2 text-base text-ink">{gloss.lead}</p>
      <p className="mt-1 text-sm text-muted">{gloss.aside}</p>
      <p className="mt-3 text-sm leading-relaxed text-muted">{sense.note}</p>
      <p className="mt-3 text-sm text-ink">
        {sense.example}
        <span className="text-muted"> · {sense.exampleRead}</span>
      </p>
      <p className="mt-3 text-sm text-faint">
        {entry.platforms.join(" / ")} · {entry.year} · {t.tone[sense.tone]} · {entry.source}
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={onApprove}
          className="h-10 rounded-full bg-pine px-4 text-sm text-bg disabled:opacity-50"
        >
          {t.reviewApprove}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={onReject}
          className="h-10 rounded-full border border-line px-4 text-sm text-warn disabled:opacity-50"
        >
          {t.reviewReject}
        </button>
      </div>
    </article>
  );
}

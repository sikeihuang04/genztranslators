import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { blocked } from "@/lib/moderation";
import { normalizeForm } from "@/lib/translate";
import type { Entry } from "@/lib/types";

const LIMIT = 200;

const toneSchema = z.enum(["warm", "ironic", "neutral", "hype", "sharp", "softened"]);

const senseSchema = z.object({
  id: z.string().min(1).max(40),
  zh: z.string().min(1).max(40),
  en: z.string().min(1).max(48),
  stitchZh: z.string().min(1).max(40),
  stitchEn: z.string().min(1).max(48),
  tone: toneSchema,
  note: z.string().min(1).max(240),
  example: z.string().min(1).max(120),
  exampleRead: z.string().min(1).max(160),
  sensitive: z.boolean().optional(),
});

export const entrySchema = z.object({
  id: z.string().min(1).max(64),
  forms: z.array(z.string().min(1).max(32)).min(1).max(8),
  lang: z.enum(["en", "zh"]),
  kind: z.enum(["exclaim", "address", "hedge", "stance", "content", "aspect", "meme"]),
  platforms: z.array(z.string().min(1).max(20)).min(1).max(4),
  year: z.string().min(1).max(12),
  heat: z.enum(["now", "fading", "classic"]),
  region: z.string().min(1).max(20),
  source: z.string().min(1).max(80),
  sensitive: z.boolean().optional(),
  senses: z.array(senseSchema).min(1).max(4),
  custom: z.boolean().optional(),
  loose: z.boolean().optional(),
});

export type AddResult = { ok: true } | { ok: false; error: "duplicate" | "blocked" | "invalid" };

export type PendingResult = { ok: boolean; entries: Entry[] };

export const listContributions = createServerFn({ method: "GET" }).handler(async (): Promise<Entry[]> => {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const rows = await sql<{ entry: Entry }>`select entry from contributions where status = 'approved' order by created_at desc limit ${LIMIT}`;
  return rows.map((row) => row.entry).filter((entry) => entrySchema.safeParse(entry).success);
});

export const addContribution = createServerFn({ method: "POST" })
  .validator(z.object({ entry: entrySchema }))
  .handler(async ({ data }): Promise<AddResult> => {
    const { getSql } = await import("@/lib/db");
    const parsed = entrySchema.safeParse(data.entry);
    if (!parsed.success) return { ok: false, error: "invalid" };
    const entry: Entry = { ...parsed.data, custom: true };
    delete entry.loose;
    const normalized = [...new Set(entry.forms.map(normalizeForm).filter(Boolean))];
    if (!normalized.length) return { ok: false, error: "invalid" };
    const blob = [
      entry.forms.join(" "),
      ...entry.senses.flatMap((sense) => [sense.zh, sense.en, sense.note, sense.example, sense.exampleRead]),
    ].join("\n");
    if (blocked(blob)) return { ok: false, error: "blocked" };
    const sql = await getSql();
    const existing = await sql<{ id: string }>`select id from contributions where status in ('pending', 'approved') and normalized_forms && ${normalized}::text[] limit 1`;
    if (existing.length) return { ok: false, error: "duplicate" };
    await sql`insert into contributions (id, entry, normalized_forms, status) values (${entry.id}, ${JSON.stringify(entry)}::jsonb, ${normalized}, 'pending')`;
    return { ok: true };
  });

export const checkReviewKey = createServerFn({ method: "POST" })
  .validator(z.object({ key: z.string().max(200) }))
  .handler(async ({ data }): Promise<boolean> => {
    const { env, isWorkspacePreview } = await import("@/lib/env.server");
    const configured = env("REVIEW_KEY") ?? (isWorkspacePreview() ? "dev-key" : undefined);
    return Boolean(configured) && data.key === configured;
  });

export const listPending = createServerFn({ method: "POST" })
  .validator(z.object({ key: z.string().max(200) }))
  .handler(async ({ data }): Promise<PendingResult> => {
    const { env, isWorkspacePreview } = await import("@/lib/env.server");
    const configured = env("REVIEW_KEY") ?? (isWorkspacePreview() ? "dev-key" : undefined);
    if (!configured || data.key !== configured) return { ok: false, entries: [] };
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    const rows = await sql<{ entry: Entry }>`select entry from contributions where status = 'pending' order by created_at desc limit 100`;
    return {
      ok: true,
      entries: rows.map((row) => row.entry).filter((entry) => entrySchema.safeParse(entry).success),
    };
  });

export const approveContribution = createServerFn({ method: "POST" })
  .validator(z.object({ key: z.string().max(200), id: z.string().max(64) }))
  .handler(async ({ data }): Promise<boolean> => {
    const { env, isWorkspacePreview } = await import("@/lib/env.server");
    const configured = env("REVIEW_KEY") ?? (isWorkspacePreview() ? "dev-key" : undefined);
    if (!configured || data.key !== configured) return false;
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`update contributions set status = 'approved' where id = ${data.id} and status = 'pending'`;
    return true;
  });

export const rejectContribution = createServerFn({ method: "POST" })
  .validator(z.object({ key: z.string().max(200), id: z.string().max(64) }))
  .handler(async ({ data }): Promise<boolean> => {
    const { env, isWorkspacePreview } = await import("@/lib/env.server");
    const configured = env("REVIEW_KEY") ?? (isWorkspacePreview() ? "dev-key" : undefined);
    if (!configured || data.key !== configured) return false;
    const { getSql } = await import("@/lib/db");
    const sql = await getSql();
    await sql`delete from contributions where id = ${data.id} and status = 'pending'`;
    return true;
  });

export const contributionsKeys = {
  approved: ["contributions", "approved"] as const,
  pending: ["contributions", "pending"] as const,
};

export function useContributions() {
  return useQuery({ queryKey: contributionsKeys.approved, queryFn: () => listContributions() });
}

export function useAddContribution() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (entry: Entry) => addContribution({ data: { entry } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: contributionsKeys.pending }),
  });
}

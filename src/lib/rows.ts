import type { Entry, Heat, Kind, Lang, Sense, Tone } from "@/lib/types";

export type Row = {
  id: string;
  forms: string[];
  lang: Lang;
  kind: Kind;
  platforms: string[];
  year: string;
  heat: Heat;
  tone: Tone;
  zh: string;
  en: string;
  sz: string;
  se: string;
  note: string;
  example: string;
  exampleRead: string;
  source: string;
  region?: string;
  sensitive?: boolean;
};

export function toSense(row: Row, id = "main"): Sense {
  return {
    id,
    zh: row.zh,
    en: row.en,
    stitchZh: row.sz,
    stitchEn: row.se,
    tone: row.tone,
    note: row.note,
    example: row.example,
    exampleRead: row.exampleRead,
    sensitive: row.sensitive,
  };
}

export function one(row: Row): Entry {
  return {
    id: row.id,
    forms: row.forms,
    lang: row.lang,
    kind: row.kind,
    platforms: row.platforms,
    year: row.year,
    heat: row.heat,
    region: row.region ?? (row.lang === "en" ? "英美" : "大陆"),
    source: row.source,
    sensitive: row.sensitive,
    senses: [toSense(row)],
  };
}

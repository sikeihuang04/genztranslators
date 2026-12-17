import type { Entry, Sense } from "@/lib/types";
import { cjkVoice, matchPlain, speakLatin, stitchOf, walkHan, type Say, type Voice } from "@/lib/voice";

export type Hit = {
  id: string;
  start: number;
  end: number;
  text: string;
  entry: Entry;
  sense: Sense;
};

export type Segment =
  | { type: "text"; text: string }
  | { type: "plain"; text: string; say: Say }
  | { type: "hit"; hit: Hit };

export type TranslateResult = {
  voice: Voice;
  segments: Segment[];
  hits: Hit[];
  sentence: string | null;
  gaps: string[];
};

type Pattern = { norm: string; entry: Entry; loose: boolean };

function lowerAscii(value: string) {
  return value.replace(/[A-Z]/g, (char) => char.toLowerCase());
}

function prep(value: string) {
  return lowerAscii(value).replace(/[’‘]/g, "'");
}

function isLatinWord(char: string) {
  return /[a-z0-9']/i.test(char);
}

function isCjk(char: string) {
  return /[\u4e00-\u9fff]/.test(char);
}

function boundaryOk(hay: string, index: number, norm: string, loose: boolean) {
  const end = index + norm.length;
  const prev = index === 0 ? "" : hay[index - 1]!;
  const next = end >= hay.length ? "" : hay[end]!;
  const latin = /[a-z0-9]/i.test(norm[0] ?? "");
  if (latin) {
    if (prev && isLatinWord(prev)) return false;
    if (next && isLatinWord(next)) return false;
    return true;
  }
  if (!loose && [...norm].length === 1) {
    if (prev && isCjk(prev)) return false;
    if (next && isCjk(next)) return false;
  }
  return true;
}

export function normalizeForm(value: string) {
  return prep(value).replace(/\s+/g, " ").trim();
}

function buildPatterns(entries: Entry[]): Pattern[] {
  const list: Pattern[] = [];
  for (const entry of entries) {
    for (const form of entry.forms) {
      const norm = prep(form);
      if (norm) list.push({ norm, entry, loose: Boolean(entry.loose) });
    }
  }
  list.sort((a, b) => b.norm.length - a.norm.length);
  return list;
}

export function pickSense(entry: Entry, window: string, choice?: string): Sense {
  if (choice) {
    const chosen = entry.senses.find((sense) => sense.id === choice);
    if (chosen) return chosen;
  }
  const id = defaultSenseId(entry, window);
  return entry.senses.find((sense) => sense.id === id) ?? entry.senses[0]!;
}

function defaultSenseId(entry: Entry, window: string) {
  if (entry.id === "kun") {
    if (/鸡你太美|你干嘛|小黑子|坤坤|蔡徐坤/.test(window)) return "idol";
    return "sub";
  }
  if (entry.id === "cooked") {
    if (/\b(dinner|lunch|breakfast|meal|food|rice|pasta)\b/i.test(window) || /饭|菜/.test(window)) {
      return "literal";
    }
    if (/\b(he|she|they|who)\s+cooked\b/i.test(window)) return "delivered";
    return "doomed";
  }
  if (entry.id === "ate") {
    if (/\b(lunch|dinner|breakfast|food|meal|pizza|burger)\b/i.test(window) || /饭|餐/.test(window)) {
      return "literal";
    }
    return "slang";
  }
  if (entry.id === "dabian") {
    if (/论文|毕业|导师|学院/.test(window)) return "academic";
    return "main";
  }
  return entry.senses[0]?.id ?? "main";
}

function walkPlain(raw: string, voice: Voice) {
  const parts: string[] = [];
  const gaps: string[] = [];
  const cjk = cjkVoice(voice);
  const tokens = raw.match(/[\u4e00-\u9fff]+|[A-Za-z0-9']+|\s+|[^\sA-Za-z0-9'\u4e00-\u9fff]+/g) ?? [];
  for (const token of tokens) {
    if (/^\s+$/.test(token)) {
      if (!cjk) parts.push(" ");
      continue;
    }
    if (/^[，,]+$/.test(token)) {
      parts.push(cjk ? "，" : ", ");
      continue;
    }
    if (/^[。．.]+$/.test(token)) {
      parts.push(cjk ? "。" : ". ");
      continue;
    }
    if (/^[！!]+$/.test(token)) {
      parts.push(cjk ? "！" : "! ");
      continue;
    }
    if (/^[？?]+$/.test(token)) {
      parts.push(cjk ? "？" : "? ");
      continue;
    }
    if (/^[、]+$/.test(token)) {
      parts.push(cjk ? "、" : ", ");
      continue;
    }
    if (/^[…]+$/.test(token) || token === "...") {
      parts.push("…");
      continue;
    }
    if (/[\u4e00-\u9fff]/.test(token)) {
      const walked = walkHan(token, voice);
      parts.push(...walked.parts.filter(Boolean));
      gaps.push(...walked.gaps);
      continue;
    }
    if (/[A-Za-z]/.test(token)) {
      const key = prep(token);
      if (voice === "en") {
        parts.push(token);
        continue;
      }
      const said = speakLatin(key, voice);
      if (said === null) {
        if (/^\d+$/.test(key)) parts.push(token);
        else {
          gaps.push(token);
          parts.push(token);
        }
      } else if (said) {
        parts.push(said);
      }
      continue;
    }
    parts.push(token);
  }
  return { parts, gaps };
}

function tidy(value: string, voice: Voice) {
  if (cjkVoice(voice)) {
    return value
      .replace(/\s+/g, "")
      .replace(/，{2,}/g, "，")
      .replace(/，([。！？])/g, "$1")
      .replace(/^[，。！？、]+/, "")
      .trim();
  }
  let out = value
    .replace(/[，、]/g, ", ")
    .replace(/\s+/g, " ")
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/,(\s*,)+/g, ",")
    .replace(/([.!?]),/g, "$1")
    .replace(/([.!?])([A-Za-z])/g, "$1 $2")
    .trim();
  if (voice === "en") {
    out = out.replace(/\bi\b/g, "I");
    if (/^[a-z]/.test(out)) out = out.charAt(0).toUpperCase() + out.slice(1);
  }
  return out;
}

function unique(values: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const key = value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(value);
  }
  return out;
}

export function translate(
  text: string,
  entries: Entry[],
  voice: Voice,
  choices: Record<string, string> = {},
): TranslateResult {
  const hay = prep(text);
  const patterns = buildPatterns(entries);
  const segments: Segment[] = [];
  const hits: Hit[] = [];
  let index = 0;
  let plain = "";

  const flush = () => {
    if (!plain) return;
    segments.push({ type: "text", text: plain });
    plain = "";
  };

  while (index < hay.length) {
    let found: Pattern | null = null;
    for (const pattern of patterns) {
      if (!hay.startsWith(pattern.norm, index)) continue;
      if (!boundaryOk(hay, index, pattern.norm, pattern.loose)) continue;
      found = pattern;
      break;
    }
    if (!found) {
      const phrase = matchPlain(hay, index);
      if (phrase) {
        flush();
        const end = index + phrase.norm.length;
        segments.push({ type: "plain", text: text.slice(index, end), say: phrase.say });
        index = end;
        continue;
      }
      plain += text[index] ?? "";
      index += 1;
      continue;
    }
    flush();
    const end = index + found.norm.length;
    const slice = text.slice(index, end);
    const id = `${index}:${found.entry.id}`;
    const sense = pickSense(found.entry, text, choices[id]);
    const hit: Hit = {
      id,
      start: index,
      end,
      text: slice,
      entry: found.entry,
      sense,
    };
    hits.push(hit);
    segments.push({ type: "hit", hit });
    index = end;
  }
  flush();

  const parts: string[] = [];
  const gaps: string[] = [];
  for (const segment of segments) {
    if (segment.type === "hit") {
      const bit = stitchOf(segment.hit.sense, voice);
      if (bit) parts.push(bit);
      continue;
    }
    if (segment.type === "plain") {
      const bit = segment.say[voice];
      if (bit) parts.push(bit);
      continue;
    }
    const walked = walkPlain(segment.text, voice);
    parts.push(...walked.parts);
    gaps.push(...walked.gaps);
  }

  const cleanGaps = unique(gaps).slice(0, 8);
  const sentence = cleanGaps.length ? null : tidy(parts.join(cjkVoice(voice) ? "" : " "), voice);

  return {
    voice,
    segments,
    hits,
    sentence: sentence || null,
    gaps: cleanGaps,
  };
}

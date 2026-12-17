export type Tone = "warm" | "ironic" | "neutral" | "hype" | "sharp" | "softened";

export type Heat = "now" | "fading" | "classic";

export type Kind = "exclaim" | "address" | "hedge" | "stance" | "content" | "aspect" | "meme";

export type Lang = "en" | "zh";

export type DirectionMode = "auto" | "en-zh" | "zh-en";

export type ResolvedDirection = "en-zh" | "zh-en";

export type Sense = {
  id: string;
  zh: string;
  en: string;
  stitchZh: string;
  stitchEn: string;
  tone: Tone;
  note: string;
  example: string;
  exampleRead: string;
  sensitive?: boolean;
};

export type Entry = {
  id: string;
  forms: string[];
  lang: Lang;
  kind: Kind;
  platforms: string[];
  year: string;
  heat: Heat;
  region: string;
  source: string;
  sensitive?: boolean;
  senses: Sense[];
  custom?: boolean;
  /** Single-character slang that should match inside a Chinese word. */
  loose?: boolean;
};

export const TONE_LABEL: Record<Tone, string> = {
  warm: "亲近",
  ironic: "损",
  neutral: "陈述",
  hype: "起哄",
  sharp: "带刺",
  softened: "替代",
};

export const HEAT_LABEL: Record<Heat, string> = {
  now: "现在还在说",
  fading: "退潮了",
  classic: "经典",
};

export const PLATFORMS = [
  "iMessage",
  "TikTok",
  "X",
  "Discord",
  "小红书",
  "微博",
  "抖音",
  "B站",
  "微信",
  "豆瓣",
] as const;

export type Platform = (typeof PLATFORMS)[number];

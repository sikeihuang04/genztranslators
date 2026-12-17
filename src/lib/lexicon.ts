import { one, toSense, type Row } from "@/lib/rows";
import { EN_ROWS } from "@/lib/seed-en";
import { ZH_ROWS } from "@/lib/seed-zh";
import { EN_FRESH, ZH_FRESH } from "@/lib/seed-fresh";
import type { Entry, Sense } from "@/lib/types";

function sense(row: Row, id: string): Sense {
  return toSense(row, id);
}

const cookedDoomed: Row = {
  id: "cooked",
  forms: ["cooked", "i'm cooked", "im cooked"],
  lang: "en",
  kind: "content",
  platforms: ["iMessage", "TikTok", "X"],
  year: "2024",
  heat: "now",
  tone: "sharp",
  zh: "没救了，完蛋",
  en: "doomed",
  sz: "没救了",
  se: "cooked",
  note: "I'm cooked 是这下完了。如果是 he cooked，常常反而是夸他做成了。后面跟着饭菜，就只是做饭。",
  example: "I'm cooked",
  exampleRead: "我完了",
  source: "2024 后短信，2026 仍是日常词",
};

const cookedDelivered: Row = {
  ...cookedDoomed,
  tone: "hype",
  zh: "他做成了，发挥了",
  en: "he delivered",
  sz: "做成了",
  se: "cooked",
  note: "let him cook / he cooked 这一层是夸，不是完蛋。",
  example: "he cooked",
  exampleRead: "他这下做成了",
};

const cookedLiteral: Row = {
  ...cookedDoomed,
  tone: "neutral",
  zh: "做了饭",
  en: "cooked a meal",
  sz: "做了",
  se: "cooked",
  note: "后面是食物的时候，就是字面。",
  example: "cooked dinner",
  exampleRead: "做了晚饭",
};

const ateSlang: Row = {
  id: "ate",
  forms: ["ate", "ate that"],
  lang: "en",
  kind: "content",
  platforms: ["TikTok", "X"],
  year: "2022",
  heat: "now",
  tone: "hype",
  zh: "表现太好，吃干抹净",
  en: "did it flawlessly",
  sz: "太会了",
  se: "ate",
  note: "ate that 是夸人做得极好。如果后面是午饭晚饭，就是普通的吃了。",
  example: "she ate",
  exampleRead: "她这下太会了",
  source: "穿搭和表演评论",
};

const ateLiteral: Row = {
  ...ateSlang,
  tone: "neutral",
  zh: "吃了",
  en: "ate, the normal past tense",
  sz: "吃了",
  se: "ate",
  note: "就是吃了。旁边有食物时读这一层。",
  example: "I ate lunch",
  exampleRead: "我吃了午饭",
};

const kunSub: Row = {
  id: "kun",
  forms: ["坤"],
  lang: "zh",
  kind: "meme",
  platforms: ["B站", "微博"],
  year: "2022",
  heat: "now",
  tone: "softened",
  zh: "骂人时的替代字，不是名字",
  en: "a substitution character standing in for an insult",
  sz: "那个替代字",
  se: "that substitution",
  note: "蔡徐坤的「鸡你太美」把坤玩成「鸡」的代字，后来又被拿去代替辱骂用字。所以坤可以是在骂，不是在叫偶像。这里不把原词写出来。旁边如果是鸡你太美、你干嘛、小黑子，读成偶像梗。",
  example: "这个坤",
  exampleRead: "这个替代字骂法",
  source: "评论区替代字，从蔡徐坤梗长出来",
  sensitive: true,
};

const kunIdol: Row = {
  ...kunSub,
  tone: "ironic",
  sensitive: false,
  zh: "蔡徐坤那个梗本身",
  en: "the Cai Xukun meme",
  sz: "坤",
  se: "Kun",
  note: "旁边有鸡你太美、你干嘛、小黑子、坤坤时，坤就是在指他，或者指那支舞。",
  example: "坤的梗",
  exampleRead: "蔡徐坤的梗",
};

function cookedEntry(): Entry {
  const base = one(cookedDoomed);
  return {
    ...base,
    senses: [sense(cookedDoomed, "doomed"), sense(cookedDelivered, "delivered"), sense(cookedLiteral, "literal")],
  };
}

function ateEntry(): Entry {
  const base = one(ateSlang);
  return {
    ...base,
    senses: [sense(ateSlang, "slang"), sense(ateLiteral, "literal")],
  };
}

function kunEntry(): Entry {
  const base = one(kunSub);
  return {
    ...base,
    loose: true,
    sensitive: false,
    senses: [sense(kunSub, "sub"), sense({ ...kunIdol, sensitive: false }, "idol")],
  };
}

const academic: Sense = {
  id: "academic",
  zh: "毕业论文答辩",
  en: "an actual thesis defense",
  stitchZh: "答辩",
  stitchEn: "thesis defense",
  tone: "neutral",
  note: "旁边有论文、毕业、导师时，就是学校里的答辩，不是灾难现场。",
  example: "明天毕业论文答辩",
  exampleRead: "明天是真正的答辩",
};

export const SEED: Entry[] = [
  ...EN_ROWS.map(one),
  ...EN_FRESH.map(one),
  ...ZH_ROWS.map(one),
  ...ZH_FRESH.map(one),
  cookedEntry(),
  ateEntry(),
  kunEntry(),
].map((entry) => (entry.id === "dabian" ? { ...entry, senses: [...entry.senses, academic] } : entry));

export function mergeLexicon(customs: Entry[]) {
  return [...customs, ...SEED];
}

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { UiLang } from "@/lib/copy";

type Draft = {
  surface: string;
  lang: "en" | "zh";
};

type TwinState = {
  draft: Draft | null;
  uiLang: UiLang;
  setDraft: (draft: Draft) => void;
  clearDraft: () => void;
  setUiLang: (lang: UiLang) => void;
};

export const useTwinStore = create<TwinState>()(
  persist(
    (set) => ({
      draft: null,
      uiLang: "zh",
      setDraft: (draft) => set({ draft }),
      clearDraft: () => set({ draft: null }),
      setUiLang: (uiLang) => set({ uiLang }),
    }),
    {
      name: "twin-lexicon",
      skipHydration: true,
      storage: createJSONStorage(() =>
        typeof window === "undefined"
          ? {
              getItem: () => null,
              setItem: () => {},
              removeItem: () => {},
            }
          : window.localStorage,
      ),
      partialize: (state) => ({ uiLang: state.uiLang }),
    },
  ),
);
